import type { VercelRequest, VercelResponse } from "@vercel/node"
import { createClient } from "@supabase/supabase-js"

import { fetchFixtures } from "./_data/apiFootball"

// --- Scoring (mirrors src/lib/scoring.ts; kept inline so the function is
// fully self-contained when bundled by Vercel) -------------------------------
const POINTS_CORRECT_RESULT = 3
const POINTS_EXACT_TOTAL = 5

function outcome(home: number, away: number): "home" | "away" | "draw" {
  if (home > away) return "home"
  if (home < away) return "away"
  return "draw"
}

function computePoints(
  ph: number,
  pa: number,
  ah: number,
  aa: number
): number {
  if (ph === ah && pa === aa) return POINTS_EXACT_TOTAL
  return outcome(ph, pa) === outcome(ah, aa) ? POINTS_CORRECT_RESULT : 0
}

/**
 * Cron endpoint: refreshes match scores from API-Football, locks predictions
 * for matches that have started, and awards points for finished matches.
 *
 * Authorized via the CRON_SECRET bearer token (Vercel sends this automatically
 * for scheduled invocations).
 */
export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  const cronSecret = process.env.CRON_SECRET
  if (cronSecret) {
    const auth = req.headers.authorization
    if (auth !== `Bearer ${cronSecret}`) {
      res.status(401).json({ error: "Unauthorized" })
      return
    }
  }

  const supabaseUrl = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseUrl || !serviceKey) {
    res.status(500).json({ error: "Supabase admin env vars are not set" })
    return
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  })

  try {
    const { source, matches } = await fetchFixtures()

    // 1. Upsert fixtures into the matches table (by api_fixture_id).
    const upsertRows = matches.map((m) => ({
      api_fixture_id: m.api_fixture_id,
      home_team: m.home_team,
      away_team: m.away_team,
      home_flag: m.home_flag,
      away_flag: m.away_flag,
      kickoff_time: m.kickoff_time,
      home_score: m.home_score,
      away_score: m.away_score,
      status: m.status,
      stage: m.stage,
      group_label: m.group_label,
    }))

    const { error: upsertError } = await supabase
      .from("matches")
      .upsert(upsertRows, { onConflict: "api_fixture_id" })
    if (upsertError) throw upsertError

    // 2. Read started / finished matches back (we need their DB ids).
    const { data: dbMatches, error: readError } = await supabase
      .from("matches")
      .select("id, home_score, away_score, status")
      .in("status", ["live", "finished"])
    if (readError) throw readError

    const startedIds = (dbMatches ?? []).map((m) => m.id)
    let lockedCount = 0
    let scoredCount = 0

    // 3. Lock predictions for any started match.
    if (startedIds.length > 0) {
      const { error: lockError, count } = await supabase
        .from("predictions")
        .update({ locked: true }, { count: "exact" })
        .in("match_id", startedIds)
        .eq("locked", false)
      if (lockError) throw lockError
      lockedCount = count ?? 0
    }

    // 4. Award points for finished matches with final scores.
    const finished = (dbMatches ?? []).filter(
      (m) =>
        m.status === "finished" &&
        m.home_score !== null &&
        m.away_score !== null
    )

    for (const match of finished) {
      const { data: predictions, error: predError } = await supabase
        .from("predictions")
        .select("id, predicted_home, predicted_away")
        .eq("match_id", match.id)
      if (predError) throw predError

      await Promise.all(
        (predictions ?? []).map((p) => {
          const points = computePoints(
            p.predicted_home,
            p.predicted_away,
            match.home_score as number,
            match.away_score as number
          )
          scoredCount += 1
          return supabase
            .from("predictions")
            .update({ points_awarded: points, locked: true })
            .eq("id", p.id)
        })
      )
    }

    res.status(200).json({
      ok: true,
      source,
      matchesUpserted: upsertRows.length,
      predictionsLocked: lockedCount,
      predictionsScored: scoredCount,
    })
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : "Update failed",
    })
  }
}
