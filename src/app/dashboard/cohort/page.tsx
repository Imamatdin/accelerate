import type { Metadata } from "next"
import { requireDirector } from "@/lib/auth/require-director"
import { getAllWeeks } from "@/lib/actions/tracker"

export const metadata: Metadata = { title: "Cohort Overview \u2014 Pulse" }
import {
  getCohortOverview,
  getCohortStats,
  getWeeklyTrend,
  getAttentionSignals,
  getWeeklyDigest,
  getSquadHealth,
} from "@/lib/actions/director"
import { CohortDashboard } from "@/components/director/cohort-dashboard"

function formatRange(start: string, end: string) {
  const s = new Date(start + "T00:00:00")
  const e = new Date(end + "T00:00:00")
  const fmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  })
  return `${fmt.format(s)} \u2013 ${fmt.format(e)}`
}

export default async function CohortPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>
}) {
  await requireDirector()

  const allWeeks = await getAllWeeks()

  if (allWeeks.length === 0) {
    return (
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Cohort Overview</h1>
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

  const selectedWeek = allWeeks.find((w) => w.id === selectedWeekId)
  if (!selectedWeek) {
    return (
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Cohort Overview</h1>
        <p className="mt-4 text-muted-foreground">Week not found.</p>
      </div>
    )
  }

  const [students, stats, trend, signals, digest, squadHealth] =
    await Promise.all([
      getCohortOverview(selectedWeek.id),
      getCohortStats(selectedWeek.id),
      getWeeklyTrend(),
      getAttentionSignals(selectedWeek.id),
      getWeeklyDigest(selectedWeek.id),
      getSquadHealth(selectedWeek.id),
    ])

  return (
    <CohortDashboard
      students={students}
      stats={stats}
      trend={trend}
      weeks={allWeeks}
      currentWeekId={selectedWeek.id}
      activeWeekId={activeWeek?.id ?? null}
      signals={signals}
      digest={digest}
      squadHealth={squadHealth}
      weekNumber={selectedWeek.week_number}
      dateRange={formatRange(selectedWeek.start_date, selectedWeek.end_date)}
    />
  )
}
