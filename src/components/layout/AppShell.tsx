import { NavLink, useNavigate } from "react-router-dom"
import {
  CalendarDaysIcon,
  ListChecksIcon,
  LogInIcon,
  LogOutIcon,
  NewspaperIcon,
  TrophyIcon,
  UserIcon,
} from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { useAuth } from "@/hooks/useAuth"
import { useProfile } from "@/hooks/useProfile"
import { useAuthDialog } from "@/components/auth/AuthDialog"
import { ThemeToggle } from "@/components/layout/ThemeToggle"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type NavItem = {
  to: string
  label: string
  icon: typeof CalendarDaysIcon
  end?: boolean
  authOnly?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Schedule", icon: CalendarDaysIcon, end: true },
  { to: "/predictions", label: "My Picks", icon: ListChecksIcon, authOnly: true },
  { to: "/leaderboard", label: "Leaderboard", icon: TrophyIcon },
  { to: "/news", label: "News", icon: NewspaperIcon },
]

function initials(name: string | null | undefined) {
  if (!name) return "?"
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { signOut, user } = useAuth()
  const { data: profile } = useProfile()
  const authDialog = useAuthDialog()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    try {
      await signOut()
      toast.success("Signed out")
      navigate("/")
    } catch {
      toast.error("Could not sign out")
    }
  }

  const displayName = profile?.display_name ?? user?.email ?? "Player"
  const navItems = NAV_ITEMS.filter((item) => user || !item.authOnly)

  // Mobile bottom-nav entries: nav items + (Profile when authed, else Sign in).
  const mobileCount = navItems.length + 1

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-2 px-4">
          <NavLink to="/" className="flex items-center gap-2 font-heading">
            <span className="text-xl" aria-hidden>
              ⚽
            </span>
            <span className="text-sm font-semibold tracking-tight sm:text-base">
              WC Pool <span className="text-primary">26</span>
            </span>
          </NavLink>

          <nav className="ml-4 hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )
                }
              >
                <item.icon className="size-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Account menu"
                    >
                      <Avatar className="size-7">
                        <AvatarImage
                          src={profile?.avatar_url ?? undefined}
                          alt=""
                        />
                        <AvatarFallback className="text-xs">
                          {initials(displayName)}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  }
                />
                <DropdownMenuContent align="end" className="w-52">
                  <div className="truncate px-1.5 py-1 text-xs font-medium text-muted-foreground">
                    {displayName}
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/profile")}>
                    <UserIcon className="size-4" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={handleSignOut}
                  >
                    <LogOutIcon className="size-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-1.5">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => authDialog.open("login")}
                >
                  Log in
                </Button>
                <Button size="sm" onClick={() => authDialog.open("signup")}>
                  Sign up
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-24 md:pb-10">
        {children}
      </main>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/90 backdrop-blur md:hidden">
        <div
          className="mx-auto grid max-w-5xl"
          style={{ gridTemplateColumns: `repeat(${mobileCount}, minmax(0, 1fr))` }}
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "flex flex-col items-center gap-1 py-2 text-[11px] font-medium transition-colors",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )
              }
            >
              <item.icon className="size-5" />
              {item.label}
            </NavLink>
          ))}

          {user ? (
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                cn(
                  "flex flex-col items-center gap-1 py-2 text-[11px] font-medium transition-colors",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )
              }
            >
              <UserIcon className="size-5" />
              Profile
            </NavLink>
          ) : (
            <button
              type="button"
              onClick={() => authDialog.open("login")}
              className="flex flex-col items-center gap-1 py-2 text-[11px] font-medium text-primary transition-colors"
            >
              <LogInIcon className="size-5" />
              Sign in
            </button>
          )}
        </div>
      </nav>
    </div>
  )
}
