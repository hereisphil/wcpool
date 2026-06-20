import type { Tables } from "@/types/database.types"

export type Profile = Tables<"profiles">
export type Match = Tables<"matches">
export type Prediction = Tables<"predictions">
export type Friendship = Tables<"friendships">
export type LeaderboardRow = Tables<"leaderboard">

export type MatchStatus = "scheduled" | "live" | "finished"

/** A match joined with the current user's prediction (if any). */
export type MatchWithPrediction = Match & {
  prediction: Prediction | null
}

/** Friendship row enriched with the other person's profile. */
export type FriendWithProfile = Friendship & {
  profile: Pick<Profile, "id" | "display_name" | "avatar_url"> | null
}

export type NewsArticle = {
  id: string
  title: string
  description: string | null
  url: string
  imageUrl: string | null
  source: string
  publishedAt: string
}

/** Knockout/group stages in tournament order, used for grouping the schedule. */
export const STAGE_ORDER = [
  "Group Stage",
  "Round of 32",
  "Round of 16",
  "Quarter-finals",
  "Semi-finals",
  "Third-place Play-off",
  "Final",
] as const

export type Stage = (typeof STAGE_ORDER)[number]
