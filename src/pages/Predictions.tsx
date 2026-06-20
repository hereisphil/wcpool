import { Link } from "react-router-dom"
import { format } from "date-fns"
import { ListChecksIcon, TargetIcon, TrophyIcon, ZapIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  POINTS_CORRECT_RESULT,
  POINTS_EXACT_TOTAL,
  computePoints,
} from "@/lib/scoring"
import { usePredictions } from "@/hooks/usePredictions"
import type { PredictionWithMatch } from "@/hooks/usePredictions"
import { PageHeader } from "@/components/PageHeader"
import { EmptyState } from "@/components/EmptyState"
import { TeamFlag } from "@/components/TeamFlag"
import { TableSkeleton } from "@/components/skeletons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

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

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof TrophyIcon
  label: string
  value: number | string
}) {
  return (
    <Card size="sm">
      <CardContent className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" />
        </div>
        <div>
          <div className="font-heading text-xl font-bold tabular-nums">
            {value}
          </div>
          <div className="text-xs text-muted-foreground">{label}</div>
        </div>
      </CardContent>
    </Card>
  )
}

export function Predictions() {
  const { data: predictions, isLoading } = usePredictions()

  const scored =
    predictions?.map((p) => ({ p, points: resolvePoints(p) })) ?? []
  const totalPoints = scored.reduce<number>((sum, s) => sum + (s.points ?? 0), 0)
  const exactScores = scored.filter((s) => s.points === POINTS_EXACT_TOTAL).length
  const correctResults = scored.filter(
    (s) => (s.points ?? 0) >= POINTS_CORRECT_RESULT
  ).length

  return (
    <div>
      <PageHeader
        title="My Picks"
        description="Every prediction you've made and how it scored."
      />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard icon={TrophyIcon} label="Total points" value={totalPoints} />
        <StatCard
          icon={ListChecksIcon}
          label="Predictions"
          value={predictions?.length ?? 0}
        />
        <StatCard icon={TargetIcon} label="Correct results" value={correctResults} />
        <StatCard icon={ZapIcon} label="Exact scores" value={exactScores} />
      </div>

      {isLoading ? (
        <TableSkeleton />
      ) : !predictions || predictions.length === 0 ? (
        <EmptyState
          icon={ListChecksIcon}
          title="No predictions yet"
          description="Head to the schedule and predict your first match to get on the board."
          action={
            <Button render={<Link to="/" />}>Make your first prediction</Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-2">
          {scored.map(({ p, points }) => {
            const finished = p.match.status === "finished"
            return (
              <Card key={p.id} size="sm">
                <CardContent className="flex items-center gap-3">
                  <div className="grid flex-1 grid-cols-[1fr_auto_1fr] items-center gap-2">
                    <TeamFlag
                      team={p.match.home_team}
                      flag={p.match.home_flag}
                      size="sm"
                    />
                    <div className="text-center text-xs text-muted-foreground">
                      <div className="font-heading text-sm font-semibold text-foreground tabular-nums">
                        {p.predicted_home}–{p.predicted_away}
                      </div>
                      {finished ? (
                        <div className="tabular-nums">
                          ({p.match.home_score}–{p.match.away_score})
                        </div>
                      ) : (
                        <div>{format(new Date(p.match.kickoff_time), "d MMM")}</div>
                      )}
                    </div>
                    <TeamFlag
                      team={p.match.away_team}
                      flag={p.match.away_flag}
                      align="end"
                      size="sm"
                      className="justify-end text-right"
                    />
                  </div>
                  <div className="w-16 shrink-0 text-right">
                    {points !== null ? (
                      <Badge
                        variant={points > 0 ? "default" : "outline"}
                        className={cn(
                          points >= 5 && "bg-emerald-600 text-white",
                          points === 3 && "bg-sky-600 text-white"
                        )}
                      >
                        +{points}
                      </Badge>
                    ) : (
                      <Badge variant="secondary">Pending</Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
