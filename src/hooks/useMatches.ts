import { useQuery } from "@tanstack/react-query"

import { supabase } from "@/lib/supabase"
import { useAuth } from "@/hooks/useAuth"
import type { Match, MatchWithPrediction, Prediction } from "@/types"

/** All matches ordered by kickoff. The canonical source is the DB matches
 * table (seeded now, refreshed by the score cron). */
export function useMatches() {
  return useQuery({
    queryKey: ["matches"],
    queryFn: async (): Promise<Match[]> => {
      const { data, error } = await supabase
        .from("matches")
        .select("*")
        .order("kickoff_time", { ascending: true })
      if (error) throw error
      return data
    },
  })
}

/** Matches joined with the current user's prediction for each. Works for
 * guests too (predictions are simply empty when signed out). */
export function useMatchesWithPredictions() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ["matches-with-predictions", user?.id ?? "guest"],
    queryFn: async (): Promise<MatchWithPrediction[]> => {
      const matchesRes = await supabase
        .from("matches")
        .select("*")
        .order("kickoff_time", { ascending: true })
      if (matchesRes.error) throw matchesRes.error

      const byMatch = new Map<number, Prediction>()
      if (user) {
        const predictionsRes = await supabase
          .from("predictions")
          .select("*")
          .eq("user_id", user.id)
        if (predictionsRes.error) throw predictionsRes.error
        for (const p of predictionsRes.data) byMatch.set(p.match_id, p)
      }

      return matchesRes.data.map((match) => ({
        ...match,
        prediction: byMatch.get(match.id) ?? null,
      }))
    },
  })
}
