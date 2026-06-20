import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { supabase } from "@/lib/supabase"
import { useAuth } from "@/hooks/useAuth"
import type { Profile } from "@/types"

export function useProfile() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user,
    queryFn: async (): Promise<Profile | null> => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user!.id)
        .maybeSingle()
      if (error) throw error
      return data
    },
  })
}

type ProfileUpdate = {
  display_name?: string
  avatar_url?: string | null
  favorite_teams?: string[]
}

export function useUpdateProfile() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (update: ProfileUpdate) => {
      const { data, error } = await supabase
        .from("profiles")
        .update(update)
        .eq("id", user!.id)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", user?.id] })
      toast.success("Profile updated")
    },
    onError: () => {
      toast.error("Could not update profile")
    },
  })
}
