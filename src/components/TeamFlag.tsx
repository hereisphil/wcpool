import { cn } from "@/lib/utils"
import { flagFor } from "@/lib/flags"

type TeamFlagProps = {
  team: string
  className?: string
  flag?: string | null
  /** Layout direction; "end" puts the flag after the name (for away teams). */
  align?: "start" | "end"
  size?: "sm" | "md" | "lg"
}

const flagSize = {
  sm: "text-base",
  md: "text-xl",
  lg: "text-2xl",
}

export function TeamFlag({
  team,
  className,
  flag,
  align = "start",
  size = "md",
}: TeamFlagProps) {
  const emoji = flag || flagFor(team)
  const flagEl = (
    <span className={cn("leading-none", flagSize[size])} aria-hidden>
      {emoji}
    </span>
  )

  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-2",
        align === "end" && "flex-row-reverse",
        className
      )}
    >
      {flagEl}
      <span className="truncate font-medium">{team}</span>
    </span>
  )
}
