import * as React from "react"
import { CheckIcon, UserPlusIcon, UserXIcon, XIcon } from "lucide-react"

import {
  useFriends,
  useRemoveFriend,
  useRespondToFriendRequest,
  useSearchProfiles,
  useSendFriendRequest,
} from "@/hooks/useFriends"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"

function initials(name: string | null | undefined) {
  if (!name) return "?"
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

function PersonRow({
  name,
  avatarUrl,
  action,
}: {
  name: string | null
  avatarUrl: string | null
  action: React.ReactNode
}) {
  return (
    <div className="flex items-center gap-2.5 py-1.5">
      <Avatar size="sm">
        <AvatarImage src={avatarUrl ?? undefined} alt="" />
        <AvatarFallback>{initials(name)}</AvatarFallback>
      </Avatar>
      <span className="flex-1 truncate text-sm font-medium">
        {name ?? "Player"}
      </span>
      {action}
    </div>
  )
}

export function FriendsManager() {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")

  const { data: friends } = useFriends()
  const { data: results, isFetching } = useSearchProfiles(query)
  const sendRequest = useSendFriendRequest()
  const respond = useRespondToFriendRequest()
  const removeFriend = useRemoveFriend()

  const existingIds = new Set([
    ...(friends?.accepted.map((e) => e.otherId) ?? []),
    ...(friends?.incoming.map((e) => e.otherId) ?? []),
    ...(friends?.outgoing.map((e) => e.otherId) ?? []),
  ])

  const incoming = friends?.incoming ?? []

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline">
            <UserPlusIcon />
            Manage friends
            {incoming.length > 0 ? (
              <span className="ml-1 inline-flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {incoming.length}
              </span>
            ) : null}
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Friends</DialogTitle>
          <DialogDescription>
            Add friends to compare picks on your private leaderboard.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-1">
          <Input
            placeholder="Search players by name…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query.trim().length >= 2 ? (
            <div className="max-h-44 overflow-y-auto">
              {isFetching ? (
                <p className="py-2 text-sm text-muted-foreground">Searching…</p>
              ) : results && results.length > 0 ? (
                results.map((profile) => (
                  <PersonRow
                    key={profile.id}
                    name={profile.display_name}
                    avatarUrl={profile.avatar_url}
                    action={
                      existingIds.has(profile.id) ? (
                        <span className="text-xs text-muted-foreground">
                          Added
                        </span>
                      ) : (
                        <Button
                          size="xs"
                          onClick={() => sendRequest.mutate(profile.id)}
                          disabled={sendRequest.isPending}
                        >
                          <UserPlusIcon />
                          Add
                        </Button>
                      )
                    }
                  />
                ))
              ) : (
                <p className="py-2 text-sm text-muted-foreground">
                  No players found.
                </p>
              )}
            </div>
          ) : null}
        </div>

        {incoming.length > 0 ? (
          <>
            <Separator />
            <div>
              <h4 className="mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Requests
              </h4>
              {incoming.map((entry) => (
                <PersonRow
                  key={entry.friendship.id}
                  name={entry.profile?.display_name ?? null}
                  avatarUrl={entry.profile?.avatar_url ?? null}
                  action={
                    <div className="flex gap-1">
                      <Button
                        size="icon-sm"
                        onClick={() =>
                          respond.mutate({
                            friendshipId: entry.friendship.id,
                            accept: true,
                          })
                        }
                        aria-label="Accept"
                      >
                        <CheckIcon />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="outline"
                        onClick={() =>
                          respond.mutate({
                            friendshipId: entry.friendship.id,
                            accept: false,
                          })
                        }
                        aria-label="Decline"
                      >
                        <XIcon />
                      </Button>
                    </div>
                  }
                />
              ))}
            </div>
          </>
        ) : null}

        <Separator />
        <div>
          <h4 className="mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Your friends ({friends?.accepted.length ?? 0})
          </h4>
          {friends && friends.accepted.length > 0 ? (
            friends.accepted.map((entry) => (
              <PersonRow
                key={entry.friendship.id}
                name={entry.profile?.display_name ?? null}
                avatarUrl={entry.profile?.avatar_url ?? null}
                action={
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    onClick={() => removeFriend.mutate(entry.friendship.id)}
                    aria-label="Remove friend"
                  >
                    <UserXIcon />
                  </Button>
                }
              />
            ))
          ) : (
            <p className="py-2 text-sm text-muted-foreground">
              No friends yet. Search above to add some.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
