import { Loader2Icon, LockKeyholeIcon } from "lucide-react"

import { useAuth } from "@/hooks/useAuth"
import { useAuthDialog } from "@/components/auth/AuthDialog"
import { EmptyState } from "@/components/EmptyState"
import { Button } from "@/components/ui/button"

/**
 * Gates a page behind authentication without redirecting away. Guests see a
 * friendly prompt that opens the sign-in modal.
 */
export function RequireAuth({
  children,
  title = "Sign in to continue",
  description = "Create a free account or log in to access this page.",
}: {
  children: React.ReactNode
  title?: string
  description?: string
}) {
  const { session, loading } = useAuth()
  const authDialog = useAuthDialog()

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2Icon className="size-6 animate-spin text-muted-foreground" />
        <span className="sr-only">Loading</span>
      </div>
    )
  }

  if (!session) {
    return (
      <EmptyState
        icon={LockKeyholeIcon}
        title={title}
        description={description}
        className="mt-10"
        action={
          <div className="flex gap-2">
            <Button onClick={() => authDialog.open("login")}>Log in</Button>
            <Button variant="outline" onClick={() => authDialog.open("signup")}>
              Sign up
            </Button>
          </div>
        }
      />
    )
  }

  return <>{children}</>
}
