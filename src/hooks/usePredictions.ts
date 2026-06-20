import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { supabase } from "@/lib/supabase"
import { useAuth } from "@/hooks/useAuth"
import type { Match, Prediction } from "@/types"

/** The current user's predictions joined with their match. */
export type PredictionWithMatch = Prediction & { match: Match }

export function usePredictions() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ["predictions", user?.id],
    enabled: !!user,
    queryFn: async (): Promise<PredictionWithMatch[]> => {
      const { data, error } = await supabase
        .from("predictions")
        .select("*, match:matches(*)")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
      if (error) throw error
      return (data ?? []) as PredictionWithMatch[]
    },
  })
}

type SavePredictionInput = {
  matchId: number
  predictedHome: number
  predictedAway: number
}

export function useSavePrediction() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      matchId,
      predictedHome,
      predictedAway,
    }: SavePredictionInput) => {
      const { data, error } = await supabase
        .from("predictions")
        .upsert(
          {
            user_id: user!.id,
            match_id: matchId,
            predicted_home: predictedHome,
            predicted_away: predictedAway,
          },
          { onConflict: "user_id,match_id" }
        )
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["matches-with-predictions", user?.id],
      })
      queryClient.invalidateQueries({ queryKey: ["predictions", user?.id] })
      toast.success("Prediction saved")
    },
    onError: (error: unknown) => {
      const message =
        error instanceof Error ? error.message : "Could not save prediction"
      // RLS rejects edits after kickoff; surface a friendly message.
      toast.error(
        message.includes("row-level security")
          ? "This match is locked — predictions are closed."
          : "Could not save prediction"
      )
    },
  })
}
