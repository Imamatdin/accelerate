"use client"

import { ProfileHeader } from "./profile-header"
import { StatsGrid } from "./stats-grid"
import { ContributionGraph } from "./contribution-graph"
import { WeekTimeline } from "./week-timeline"
import type { ProfileWithStats } from "@/lib/actions/profile-page"

interface ProfilePageProps {
  data: ProfileWithStats
  editable: boolean
}

export function ProfilePage({ data, editable }: ProfilePageProps) {
  const { profile, stats, entries } = data

  return (
    <div className="space-y-6">
      <ProfileHeader profile={profile} editable={editable} />
      <StatsGrid stats={stats} />

      <div>
        <h2 className="mb-2 text-sm font-medium text-muted-foreground">
          Activity
        </h2>
        <ContributionGraph
          entries={entries}
          allWeekCount={stats.totalWeeks}
        />
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Weekly Timeline</h2>
        <WeekTimeline entries={entries} isOwnProfile={editable} />
      </div>
    </div>
  )
}
