import { CrownIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { useAuth } from "@/hooks/useAuth"
import type { LeaderboardRow } from "@/types"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

function initials(name: string | null) {
  if (!name) return "?"
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

const rankStyles: Record<number, string> = {
  1: "text-amber-500",
  2: "text-zinc-400",
  3: "text-orange-700 dark:text-orange-400",
}

export function LeaderboardTable({ rows }: { rows: LeaderboardRow[] }) {
  const { user } = useAuth()

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12 text-center">#</TableHead>
          <TableHead>Player</TableHead>
          <TableHead className="text-right">Exact</TableHead>
          <TableHead className="text-right">Picks</TableHead>
          <TableHead className="text-right">Points</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, index) => {
          const rank = index + 1
          const isMe = row.user_id === user?.id
          return (
            <TableRow
              key={row.user_id ?? index}
              className={cn(isMe && "bg-primary/5 hover:bg-primary/10")}
            >
              <TableCell className="text-center">
                <span
                  className={cn(
                    "inline-flex items-center justify-center font-heading font-bold tabular-nums",
                    rankStyles[rank]
                  )}
                >
                  {rank <= 3 ? <CrownIcon className="size-4" /> : rank}
                </span>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2.5">
                  <Avatar size="sm">
                    <AvatarImage src={row.avatar_url ?? undefined} alt="" />
                    <AvatarFallback>
                      {initials(row.display_name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="truncate font-medium">
                    {row.display_name ?? "Player"}
                  </span>
                  {isMe ? (
                    <Badge variant="secondary" className="shrink-0">
                      You
                    </Badge>
                  ) : null}
                </div>
              </TableCell>
              <TableCell className="text-right tabular-nums text-muted-foreground">
                {row.exact_scores ?? 0}
              </TableCell>
              <TableCell className="text-right tabular-nums text-muted-foreground">
                {row.total_predictions ?? 0}
              </TableCell>
              <TableCell className="text-right font-heading font-bold tabular-nums">
                {row.total_points ?? 0}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
