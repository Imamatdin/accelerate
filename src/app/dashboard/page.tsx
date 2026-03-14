import type { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = { title: "My Week \u2014 Pulse" }
import { getProfile } from "@/lib/auth/get-profile"
import {
  getAllWeeks,
  getOrCreateEntry,
  getPreviousWeekEntry,
} from "@/lib/actions/tracker"
import { WeeklyTrackerForm } from "@/components/tracker/weekly-tracker-form"

export default async function MyWeekPage({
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
        <h1 className="text-2xl font-bold tracking-tight">My Week</h1>
        <p className="mt-4 text-muted-foreground">
          No weekly cycles have been created yet. Ask a director to set one up.
        </p>
      </div>
    )
  }

  const activeWeek = allWeeks.find((w) => w.is_active) ?? null
  const params = await searchParams
  const selectedWeekId =
    params.week ?? activeWeek?.id ?? allWeeks[allWeeks.length - 1].id

  const selectedWeek = allWeeks.find((w) => w.id === selectedWeekId)
  if (!selectedWeek) redirect("/dashboard")

  const entry = await getOrCreateEntry(profile.id, selectedWeek.id)

  let previousWeekEntry = null
  if (activeWeek && selectedWeek.id === activeWeek.id) {
    previousWeekEntry = await getPreviousWeekEntry(profile.id, selectedWeek.id)
  }

  return (
    <WeeklyTrackerForm
      entry={entry}
      week={selectedWeek}
      profile={profile}
      allWeeks={allWeeks}
      activeWeekId={activeWeek?.id ?? null}
      previousWeekEntry={previousWeekEntry}
    />
  )
}
