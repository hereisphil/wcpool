import { SEED_FIXTURES, type NormalizedMatch } from "./fixtures"

const API_BASE = "https://v3.football.api-sports.io"
// World Cup league id in API-Football is 1.
const WORLD_CUP_LEAGUE_ID = 1
const SEASON = 2026

function mapStatus(short: string): NormalizedMatch["status"] {
  if (["FT", "AET", "PEN", "WO"].includes(short)) return "finished"
  if (["1H", "2H", "HT", "ET", "BT", "P", "LIVE", "INT"].includes(short))
    return "live"
  return "scheduled"
}

function mapStage(round: string | undefined): string {
  if (!round) return "Group Stage"
  const r = round.toLowerCase()
  if (r.includes("final") && !r.includes("semi") && !r.includes("quarter"))
    return "Final"
  if (r.includes("3rd") || r.includes("third")) return "Third-place Play-off"
  if (r.includes("semi")) return "Semi-finals"
  if (r.includes("quarter")) return "Quarter-finals"
  if (r.includes("16")) return "Round of 16"
  if (r.includes("32")) return "Round of 32"
  return "Group Stage"
}

type ApiFootballFixture = {
  fixture: { id: number; date: string; status: { short: string } }
  league: { round?: string }
  teams: { home: { name: string }; away: { name: string } }
  goals: { home: number | null; away: number | null }
}

/**
 * Fetches World Cup 2026 fixtures from API-Football and normalizes them.
 * Returns the seeded fallback when no key is configured or the API has no
 * data yet (the 2026 tournament may not be populated until closer to kickoff).
 */
export async function fetchFixtures(): Promise<{
  source: "api-football" | "seed"
  matches: NormalizedMatch[]
}> {
  const key = process.env.API_FOOTBALL_KEY
  if (!key) {
    return { source: "seed", matches: SEED_FIXTURES }
  }

  try {
    const res = await fetch(
      `${API_BASE}/fixtures?league=${WORLD_CUP_LEAGUE_ID}&season=${SEASON}`,
      { headers: { "x-apisports-key": key } }
    )
    if (!res.ok) throw new Error(`API-Football ${res.status}`)

    const json = (await res.json()) as { response?: ApiFootballFixture[] }
    const rows = json.response ?? []
    if (rows.length === 0) {
      return { source: "seed", matches: SEED_FIXTURES }
    }

    const matches: NormalizedMatch[] = rows.map((row) => ({
      api_fixture_id: row.fixture.id,
      home_team: row.teams.home.name,
      away_team: row.teams.away.name,
      home_flag: null,
      away_flag: null,
      kickoff_time: row.fixture.date,
      home_score: row.goals.home,
      away_score: row.goals.away,
      status: mapStatus(row.fixture.status.short),
      stage: mapStage(row.league.round),
      group_label: row.league.round ?? null,
    }))

    return { source: "api-football", matches }
  } catch {
    // Network/auth failure — degrade gracefully to seed data.
    return { source: "seed", matches: SEED_FIXTURES }
  }
}
