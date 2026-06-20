import { TrophyIcon, UsersIcon } from "lucide-react"

import {
  useFriendsLeaderboard,
  useGlobalLeaderboard,
} from "@/hooks/useLeaderboard"
import { PageHeader } from "@/components/PageHeader"
import { LeaderboardTable } from "@/components/LeaderboardTable"
import { FriendsManager } from "@/components/FriendsManager"
import { EmptyState } from "@/components/EmptyState"
import { TableSkeleton } from "@/components/skeletons"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function Leaderboard() {
  const global = useGlobalLeaderboard()
  const friends = useFriendsLeaderboard()

  return (
    <div>
      <PageHeader
        title="Leaderboard"
        description="3 points for the right result, 5 for the exact score."
        action={<FriendsManager />}
      />

      <Tabs defaultValue="global" className="gap-6">
        <TabsList>
          <TabsTrigger value="global">
            <TrophyIcon />
            Global
          </TabsTrigger>
          <TabsTrigger value="friends">
            <UsersIcon />
            Friends
          </TabsTrigger>
        </TabsList>

        <TabsContent value="global">
          {global.isLoading ? (
            <TableSkeleton />
          ) : global.data && global.data.length > 0 ? (
            <Card className="py-0">
              <LeaderboardTable rows={global.data} />
            </Card>
          ) : (
            <EmptyState
              icon={TrophyIcon}
              title="No rankings yet"
              description="Once matches finish and points are awarded, the leaderboard fills up here."
            />
          )}
        </TabsContent>

        <TabsContent value="friends">
          {friends.isLoading ? (
            <TableSkeleton />
          ) : friends.data && friends.data.length > 1 ? (
            <Card className="py-0">
              <LeaderboardTable rows={friends.data} />
            </Card>
          ) : (
            <EmptyState
              icon={UsersIcon}
              title="Your friends group is empty"
              description="Add friends to see how you stack up against just your group."
              action={<FriendsManager />}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
