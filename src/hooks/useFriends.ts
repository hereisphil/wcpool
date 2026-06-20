import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { supabase } from "@/lib/supabase"
import { useAuth } from "@/hooks/useAuth"
import type { Friendship, Profile } from "@/types"

type FriendEntry = {
  friendship: Friendship
  profile: Pick<Profile, "id" | "display_name" | "avatar_url"> | null
  /** The other person's user id (not the current user). */
  otherId: string
}

export type FriendsData = {
  accepted: FriendEntry[]
  incoming: FriendEntry[]
  outgoing: FriendEntry[]
  friendIds: string[]
}

export function useFriends() {
  const { user } = useAuth()
  const userId = user?.id

  return useQuery({
    queryKey: ["friends", userId],
    enabled: !!userId,
    queryFn: async (): Promise<FriendsData> => {
      const { data: rows, error } = await supabase
        .from("friendships")
        .select("*")
        .or(`user_id.eq.${userId},friend_id.eq.${userId}`)
      if (error) throw error

      const otherIds = Array.from(
        new Set(
          (rows ?? []).map((r) =>
            r.user_id === userId ? r.friend_id : r.user_id
          )
        )
      )

      const profilesById = new Map<
        string,
        Pick<Profile, "id" | "display_name" | "avatar_url">
      >()
      if (otherIds.length > 0) {
        const { data: profiles, error: profErr } = await supabase
          .from("profiles")
          .select("id, display_name, avatar_url")
          .in("id", otherIds)
        if (profErr) throw profErr
        for (const p of profiles ?? []) profilesById.set(p.id, p)
      }

      const toEntry = (friendship: Friendship): FriendEntry => {
        const otherId =
          friendship.user_id === userId
            ? friendship.friend_id
            : friendship.user_id
        return {
          friendship,
          otherId,
          profile: profilesById.get(otherId) ?? null,
        }
      }

      const accepted: FriendEntry[] = []
      const incoming: FriendEntry[] = []
      const outgoing: FriendEntry[] = []

      for (const row of rows ?? []) {
        const entry = toEntry(row)
        if (row.status === "accepted") {
          accepted.push(entry)
        } else if (row.friend_id === userId) {
          incoming.push(entry)
        } else {
          outgoing.push(entry)
        }
      }

      return {
        accepted,
        incoming,
        outgoing,
        friendIds: accepted.map((e) => e.otherId),
      }
    },
  })
}

export function useSearchProfiles(query: string) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ["profile-search", query],
    enabled: query.trim().length >= 2,
    queryFn: async (): Promise<Profile[]> => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .ilike("display_name", `%${query.trim()}%`)
        .neq("id", user!.id)
        .limit(10)
      if (error) throw error
      return data ?? []
    },
  })
}

export function useSendFriendRequest() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (friendId: string) => {
      const { error } = await supabase.from("friendships").insert({
        user_id: user!.id,
        friend_id: friendId,
        status: "pending",
      })
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["friends", user?.id] })
      toast.success("Friend request sent")
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : ""
      toast.error(
        message.includes("duplicate")
          ? "You already have a connection with this user"
          : "Could not send request"
      )
    },
  })
}

export function useRespondToFriendRequest() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      friendshipId,
      accept,
    }: {
      friendshipId: number
      accept: boolean
    }) => {
      if (accept) {
        const { error } = await supabase
          .from("friendships")
          .update({ status: "accepted" })
          .eq("id", friendshipId)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from("friendships")
          .delete()
          .eq("id", friendshipId)
        if (error) throw error
      }
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["friends", user?.id] })
      queryClient.invalidateQueries({ queryKey: ["leaderboard"] })
      toast.success(variables.accept ? "Friend added" : "Request declined")
    },
    onError: () => toast.error("Something went wrong"),
  })
}

export function useRemoveFriend() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (friendshipId: number) => {
      const { error } = await supabase
        .from("friendships")
        .delete()
        .eq("id", friendshipId)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["friends", user?.id] })
      queryClient.invalidateQueries({ queryKey: ["leaderboard"] })
      toast.success("Friend removed")
    },
    onError: () => toast.error("Could not remove friend"),
  })
}
