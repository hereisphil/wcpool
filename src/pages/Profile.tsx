import * as React from "react"
import { Loader2Icon, SaveIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { flagFor, WORLD_CUP_TEAMS } from "@/lib/flags"
import {
  POINTS_CORRECT_RESULT,
  POINTS_EXACT_TOTAL,
  computePoints,
} from "@/lib/scoring"
import { useAuth } from "@/hooks/useAuth"
import { useProfile, useUpdateProfile } from "@/hooks/useProfile"
import { usePredictions } from "@/hooks/usePredictions"
import type { PredictionWithMatch } from "@/hooks/usePredictions"
import type { Profile } from "@/types"
import { PageHeader } from "@/components/PageHeader"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"

function initials(name: string | null | undefined) {
  if (!name) return "?"
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

function resolvePoints(p: PredictionWithMatch): number | null {
  if (p.points_awarded !== null) return p.points_awarded
  if (
    p.match.status === "finished" &&
    p.match.home_score !== null &&
    p.match.away_score !== null
  ) {
    return computePoints(
      p.predicted_home,
      p.predicted_away,
      p.match.home_score,
      p.match.away_score
    )
  }
  return null
}

export function Profile() {
  const { data: profile, isLoading } = useProfile()

  if (isLoading || !profile) {
    return (
      <div>
        <PageHeader title="Profile" description="Manage your account and stats." />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  return <ProfileContent profile={profile} />
}

function ProfileContent({ profile }: { profile: Profile }) {
  const { user } = useAuth()
  const { data: predictions } = usePredictions()
  const updateProfile = useUpdateProfile()

  const [displayName, setDisplayName] = React.useState(
    profile.display_name ?? ""
  )
  const [avatarUrl, setAvatarUrl] = React.useState(profile.avatar_url ?? "")
  const [favorites, setFavorites] = React.useState<string[]>(
    profile.favorite_teams ?? []
  )

  const toggleFavorite = (team: string) => {
    setFavorites((current) =>
      current.includes(team)
        ? current.filter((t) => t !== team)
        : [...current, team]
    )
  }

  const dirty =
    profile != null &&
    (displayName !== (profile.display_name ?? "") ||
      avatarUrl !== (profile.avatar_url ?? "") ||
      JSON.stringify([...favorites].sort()) !==
        JSON.stringify([...(profile.favorite_teams ?? [])].sort()))

  const handleSave = () => {
    updateProfile.mutate({
      display_name: displayName.trim() || "Player",
      avatar_url: avatarUrl.trim() || null,
      favorite_teams: favorites,
    })
  }

  const scored = predictions?.map(resolvePoints) ?? []
  const totalPoints = scored.reduce<number>((sum, p) => sum + (p ?? 0), 0)
  const exactScores = scored.filter((p) => p === POINTS_EXACT_TOTAL).length
  const correctResults = scored.filter(
    (p) => (p ?? 0) >= POINTS_CORRECT_RESULT
  ).length
  const predictionCount = predictions?.length ?? 0
  const accuracy =
    predictionCount > 0
      ? Math.round((correctResults / predictionCount) * 100)
      : 0

  return (
    <div>
      <PageHeader title="Profile" description="Manage your account and stats." />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardContent className="flex flex-col items-center gap-3 pt-2 text-center">
              <Avatar size="lg" className="size-20">
                <AvatarImage src={avatarUrl || undefined} alt="" />
                <AvatarFallback className="text-2xl">
                  {initials(displayName)}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="font-heading text-lg font-bold">
                  {displayName || "Player"}
                </div>
                <div className="text-sm text-muted-foreground">
                  {user?.email}
                </div>
              </div>
              {favorites.length > 0 ? (
                <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                  {favorites.map((team) => (
                    <span
                      key={team}
                      className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs"
                    >
                      <span aria-hidden>{flagFor(team)}</span>
                      {team}
                    </span>
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Your stats</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <Stat label="Total points" value={totalPoints} />
              <Stat label="Predictions" value={predictionCount} />
              <Stat label="Exact scores" value={exactScores} />
              <Stat label="Result accuracy" value={`${accuracy}%`} />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Edit profile</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="displayName">Display name</Label>
              <Input
                id="displayName"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={40}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="avatarUrl">Avatar URL</Label>
              <Input
                id="avatarUrl"
                placeholder="https://…"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Paste a link to an image to use as your avatar.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <Label>Favorite teams</Label>
              <div className="flex flex-wrap gap-1.5">
                {WORLD_CUP_TEAMS.map((team) => {
                  const active = favorites.includes(team)
                  return (
                    <button
                      key={team}
                      type="button"
                      onClick={() => toggleFavorite(team)}
                      aria-pressed={active}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <span aria-hidden>{flagFor(team)}</span>
                      {team}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                onClick={handleSave}
                disabled={!dirty || updateProfile.isPending}
              >
                {updateProfile.isPending ? (
                  <Loader2Icon className="animate-spin" />
                ) : (
                  <SaveIcon />
                )}
                Save changes
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg bg-muted/50 p-3">
      <div className="font-heading text-2xl font-bold tabular-nums">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  )
}
