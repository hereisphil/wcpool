import * as React from "react"
import { format, isToday, isTomorrow } from "date-fns"
import { CheckIcon, LockIcon, MinusIcon, PlusIcon, RadioIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { computePoints, pointsLabel } from "@/lib/scoring"
import { useAuth } from "@/hooks/useAuth"
import { useSavePrediction } from "@/hooks/usePredictions"
import { useAuthDialog } from "@/components/auth/AuthDialog"
import type { MatchWithPrediction } from "@/types"
import { TeamFlag } from "@/components/TeamFlag"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

function kickoffLabel(date: Date) {
  if (isToday(date)) return `Today, ${format(date, "h:mm a")}`
  if (isTomorrow(date)) return `Tomorrow, ${format(date, "h:mm a")}`
  return format(date, "EEE d MMM, h:mm a")
}

function ScoreStepper({
  value,
  onChange,
  disabled,
  label,
}: {
  value: number | null
  onChange: (next: number) => void
  disabled?: boolean
  label: string
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          disabled={disabled || (value ?? 0) <= 0}
          onClick={() => onChange(Math.max(0, (value ?? 0) - 1))}
          aria-label={`Decrease ${label} score`}
        >
          <MinusIcon />
        </Button>
        <div
          className="w-9 text-center font-heading text-2xl font-semibold tabular-nums"
          aria-live="polite"
        >
          {value ?? "–"}
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          disabled={disabled}
          onClick={() => onChange((value ?? 0) + 1)}
          aria-label={`Increase ${label} score`}
        >
          <PlusIcon />
        </Button>
      </div>
      <span className="sr-only">{label}</span>
    </div>
  )
}

export function MatchCard({ match }: { match: MatchWithPrediction }) {
  const kickoff = React.useMemo(
    () => new Date(match.kickoff_time),
    [match.kickoff_time]
  )
  const isLocked = match.status !== "scheduled" || kickoff <= new Date()
  const isFinished = match.status === "finished"
  const isLive = match.status === "live"

  const { user } = useAuth()
  const authDialog = useAuthDialog()
  const save = useSavePrediction()

  const [home, setHome] = React.useState<number | null>(
    match.prediction?.predicted_home ?? null
  )
  const [away, setAway] = React.useState<number | null>(
    match.prediction?.predicted_away ?? null
  )

  const dirty =
    home !== (match.prediction?.predicted_home ?? null) ||
    away !== (match.prediction?.predicted_away ?? null)
  const canSave = home !== null && away !== null && dirty && !isLocked

  const handleSave = () => {
    if (home === null || away === null) return
    save.mutate({ matchId: match.id, predictedHome: home, predictedAway: away })
  }

  // Points: prefer authoritative value, else preview for finished matches.
  const points =
    match.prediction?.points_awarded ??
    (isFinished &&
    match.prediction &&
    match.home_score !== null &&
    match.away_score !== null
      ? computePoints(
          match.prediction.predicted_home,
          match.prediction.predicted_away,
          match.home_score,
          match.away_score
        )
      : null)

  return (
    <Card size="sm" className="transition-shadow hover:ring-foreground/15">
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="truncate">
            {match.group_label ?? match.stage}
          </span>
          <span className="flex items-center gap-1.5">
            {isLive ? (
              <Badge
                variant="destructive"
                className="gap-1 bg-destructive/15 text-destructive"
              >
                <RadioIcon className="size-3 animate-pulse" />
                Live
              </Badge>
            ) : isFinished ? (
              <Badge variant="secondary">Full time</Badge>
            ) : (
              <span className="tabular-nums">{kickoffLabel(kickoff)}</span>
            )}
          </span>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <TeamFlag
            team={match.home_team}
            flag={match.home_flag}
            className="justify-start"
          />

          <div className="flex flex-col items-center px-1">
            {isFinished || isLive ? (
              <div className="font-heading text-2xl font-bold tabular-nums">
                {match.home_score ?? 0}
                <span className="mx-1 text-muted-foreground">-</span>
                {match.away_score ?? 0}
              </div>
            ) : (
              <span className="text-xs font-medium text-muted-foreground">
                vs
              </span>
            )}
          </div>

          <TeamFlag
            team={match.away_team}
            flag={match.away_flag}
            align="end"
            className="justify-end text-right"
          />
        </div>

        {/* Prediction row */}
        {isLocked ? (
          <div className="flex items-center justify-between rounded-lg bg-muted/60 px-3 py-2 text-sm">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <LockIcon className="size-3.5" />
              {match.prediction
                ? `Your pick: ${match.prediction.predicted_home}–${match.prediction.predicted_away}`
                : "No prediction made"}
            </span>
            {points !== null ? (
              <Badge
                variant={points > 0 ? "default" : "outline"}
                className={cn(
                  points >= 5 && "bg-emerald-600 text-white",
                  points === 3 && "bg-sky-600 text-white"
                )}
                title={pointsLabel(points)}
              >
                +{points} pts
              </Badge>
            ) : null}
          </div>
        ) : !user ? (
          <Button
            variant="outline"
            className="w-full"
            onClick={() => authDialog.open("login")}
          >
            Sign in to predict
          </Button>
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-lg bg-muted/40 px-3 py-2">
            <div className="flex items-center gap-3">
              <ScoreStepper
                value={home}
                onChange={setHome}
                disabled={save.isPending}
                label={match.home_team}
              />
              <span className="text-muted-foreground">–</span>
              <ScoreStepper
                value={away}
                onChange={setAway}
                disabled={save.isPending}
                label={match.away_team}
              />
            </div>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={!canSave || save.isPending}
            >
              {match.prediction ? (
                <>
                  <CheckIcon /> Update
                </>
              ) : (
                "Predict"
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
