import { Link } from "react-router-dom"

import { Button } from "@/components/ui/button"

export function NotFound() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="text-6xl" aria-hidden>
        ⚽
      </div>
      <h1 className="font-heading text-3xl font-bold">Page not found</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        That page has gone out of bounds. Let&apos;s get you back in the game.
      </p>
      <Button render={<Link to="/" />}>Back to schedule</Button>
    </div>
  )
}
