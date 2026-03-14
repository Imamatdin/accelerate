import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getProfile } from "@/lib/auth/get-profile"

export const metadata: Metadata = { title: "Community \u2014 Pulse" }
import { getAllWeeks } from "@/lib/actions/tracker"
import {
  getCommunityEntries,
  getSquadMemberIds,
} from "@/lib/actions/community"
import { CommunityFeed } from "@/components/community/community-feed"

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>
}) {
  const profile = await getProfile()
  if (!profile) redirect("/login")

  const allWeeks = await getAllWeeks()
  if (allWeeks.length === 0) {
    return (
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Community</h1>
        <p className="mt-4 text-muted-foreground">
          No weekly cycles have been created yet.
        </p>
      </div>
    )
  }

  const activeWeek = allWeeks.find((w) => w.is_active) ?? null
  const params = await searchParams
  const selectedWeekId =
    params.week ?? activeWeek?.id ?? allWeeks[allWeeks.length - 1].id

  const [entries, squadMemberIds] = await Promise.all([
    getCommunityEntries(selectedWeekId, profile.id),
    getSquadMemberIds(profile.id),
  ])

  return (
    <CommunityFeed
      entries={entries}
      weeks={allWeeks}
      currentWeekId={selectedWeekId}
      activeWeekId={activeWeek?.id ?? null}
      squadMemberIds={squadMemberIds}
      currentUserId={profile.id}
    />
  )
}
