import * as React from "react"
import { CalendarOffIcon } from "lucide-react"

import { STAGE_ORDER } from "@/types"
import type { MatchWithPrediction } from "@/types"
import { useMatchesWithPredictions } from "@/hooks/useMatches"
import { PageHeader } from "@/components/PageHeader"
import { MatchCard } from "@/components/MatchCard"
import { EmptyState } from "@/components/EmptyState"
import { MatchListSkeleton } from "@/components/skeletons"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type Filter = "upcoming" | "results" | "all"

function filterMatches(matches: MatchWithPrediction[], filter: Filter) {
  if (filter === "upcoming")
    return matches.filter((m) => m.status === "scheduled" || m.status === "live")
  if (filter === "results") return matches.filter((m) => m.status === "finished")
  return matches
}

function groupByStage(matches: MatchWithPrediction[]) {
  const groups = new Map<string, MatchWithPrediction[]>()
  for (const match of matches) {
    const list = groups.get(match.stage) ?? []
    list.push(match)
    groups.set(match.stage, list)
  }
  return Array.from(groups.entries()).sort((a, b) => {
    const ai = STAGE_ORDER.indexOf(a[0] as (typeof STAGE_ORDER)[number])
    const bi = STAGE_ORDER.indexOf(b[0] as (typeof STAGE_ORDER)[number])
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
  })
}

function MatchGrid({ matches }: { matches: MatchWithPrediction[] }) {
  const grouped = groupByStage(matches)
  return (
    <div className="flex flex-col gap-8">
      {grouped.map(([stage, stageMatches]) => (
        <section key={stage}>
          <h2 className="mb-3 font-heading text-sm font-semibold tracking-wide text-muted-foreground uppercase">
            {stage}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {stageMatches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

export function Schedule() {
  const { data: matches, isLoading, isError } = useMatchesWithPredictions()
  const [filter, setFilter] = React.useState<Filter>("upcoming")

  const predictionsMade =
    matches?.filter((m) => m.prediction).length ?? 0

  return (
    <div>
      <PageHeader
        title="Match Schedule"
        description="Predict the score before kickoff. Picks lock when the match starts."
      />

      <Tabs
        value={filter}
        onValueChange={(value) => setFilter(value as Filter)}
        className="gap-6"
      >
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
          <TabsTrigger value="all">All</TabsTrigger>
        </TabsList>

        {isLoading ? (
          <MatchListSkeleton />
        ) : isError ? (
          <EmptyState
            icon={CalendarOffIcon}
            title="Couldn't load matches"
            description="Something went wrong fetching the schedule. Please try again."
          />
        ) : !matches || matches.length === 0 ? (
          <EmptyState
            icon={CalendarOffIcon}
            title="No matches yet"
            description="Fixtures will appear here as soon as they're published."
          />
        ) : (
          (["upcoming", "results", "all"] as const).map((value) => {
            const filtered = filterMatches(matches, value)
            return (
              <TabsContent key={value} value={value}>
                {filtered.length === 0 ? (
                  <EmptyState
                    icon={CalendarOffIcon}
                    title={
                      value === "results"
                        ? "No finished matches yet"
                        : "Nothing here yet"
                    }
                    description={
                      value === "upcoming"
                        ? "All matches have kicked off. Check the Results tab."
                        : "Check back soon."
                    }
                  />
                ) : (
                  <MatchGrid matches={filtered} />
                )}
              </TabsContent>
            )
          })
        )}
      </Tabs>

      {predictionsMade > 0 ? (
        <p className="mt-6 text-center text-xs text-muted-foreground">
          You&apos;ve made {predictionsMade} prediction
          {predictionsMade === 1 ? "" : "s"} so far.
        </p>
      ) : null}
    </div>
  )
}
