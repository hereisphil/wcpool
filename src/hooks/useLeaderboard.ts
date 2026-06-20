import { useQuery } from "@tanstack/react-query"

import { supabase } from "@/lib/supabase"
import { useAuth } from "@/hooks/useAuth"
import { useFriends } from "@/hooks/useFriends"
import type { LeaderboardRow } from "@/types"

export function useGlobalLeaderboard() {
  return useQuery({
    queryKey: ["leaderboard", "global"],
    queryFn: async (): Promise<LeaderboardRow[]> => {
      const { data, error } = await supabase
        .from("leaderboard")
        .select("*")
        .order("total_points", { ascending: false })
        .order("exact_scores", { ascending: false })
        .limit(200)
      if (error) throw error
      return data ?? []
    },
  })
}

/** Leaderboard filtered to the current user and their accepted friends. */
export function useFriendsLeaderboard() {
  const { user } = useAuth()
  const { data: friends } = useFriends()

  const ids = [user?.id, ...(friends?.friendIds ?? [])].filter(
    Boolean
  ) as string[]

  return useQuery({
    queryKey: ["leaderboard", "friends", ids],
    enabled: !!user && !!friends,
    queryFn: async (): Promise<LeaderboardRow[]> => {
      const { data, error } = await supabase
        .from("leaderboard")
        .select("*")
        .in("user_id", ids)
        .order("total_points", { ascending: false })
        .order("exact_scores", { ascending: false })
      if (error) throw error
      return data ?? []
    },
  })
}
