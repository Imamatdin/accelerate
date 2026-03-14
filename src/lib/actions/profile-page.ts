"use server"

import { createClient } from "@/lib/supabase/server"
import type { Profile, TrackerEntry, WeeklyCycle } from "@/lib/types/database"
import { calculateStreaks } from "@/lib/utils/streak"

export interface ProfileStats {
  totalWeeks: number
  submittedWeeks: number
  currentStreak: number
  longestStreak: number
  totalGoalsCompleted: number
  averageSquadRating: number | null
  attendanceRate: number
}

export interface ProfileWithStats {
  profile: Profile
  stats: ProfileStats
  entries: (TrackerEntry & { week: WeeklyCycle })[]
}

function computeStats(
  entries: (TrackerEntry & { week: WeeklyCycle })[],
  totalWeeks: number
): ProfileStats {
  const submittedWeeks = entries.filter((e) => e.submitted_at).length

  const weekEntries = entries.map((e) => ({
    week_number: e.week.week_number,
    submitted_at: e.submitted_at,
  }))
  const { current, longest } = calculateStreaks(weekEntries, totalWeeks)

  let totalGoalsCompleted = 0
  for (const entry of entries) {
    const goals = (entry.monthly_goals ?? []) as {
      text: string
      completed: boolean
    }[]
    totalGoalsCompleted += goals.filter(
      (g) => g.completed && g.text.trim()
    ).length
  }

  const ratings = entries
    .map((e) => e.squad_sync_rating)
    .filter((r): r is number => r !== null)
  const averageSquadRating =
    ratings.length > 0
      ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10
      : null

  const attendedCount = entries.filter((e) => e.attended).length
  const attendanceRate =
    totalWeeks > 0 ? Math.round((attendedCount / totalWeeks) * 100) : 0

  return {
    totalWeeks,
    submittedWeeks,
    currentStreak: current,
    longestStreak: longest,
    totalGoalsCompleted,
    averageSquadRating,
    attendanceRate,
  }
}

export async function getProfileWithStats(
  userId: string
): Promise<ProfileWithStats | null> {
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single()

  if (!profile) return null

  const { data: weeks } = await supabase
    .from("weekly_cycles")
    .select("*")
    .order("week_number", { ascending: true })

  const allWeeks = (weeks ?? []) as WeeklyCycle[]

  const { data: rawEntries } = await supabase
    .from("tracker_entries")
    .select("*")
    .eq("user_id", userId)

  const entriesRaw = (rawEntries ?? []) as TrackerEntry[]
  const weekMap = new Map(allWeeks.map((w) => [w.id, w]))

  const entries = entriesRaw
    .filter((e) => weekMap.has(e.week_id))
    .map((e) => ({ ...e, week: weekMap.get(e.week_id)! }))
    .sort((a, b) => b.week.week_number - a.week.week_number)

  const maxWeek =
    allWeeks.length > 0 ? allWeeks[allWeeks.length - 1].week_number : 0

  return {
    profile: profile as Profile,
    stats: computeStats(entries, maxWeek),
    entries,
  }
}

export async function getPublicProfileWithStats(
  userId: string
): Promise<ProfileWithStats | null> {
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single()

  if (!profile) return null

  const { data: weeks } = await supabase
    .from("weekly_cycles")
    .select("*")
    .order("week_number", { ascending: true })

  const allWeeks = (weeks ?? []) as WeeklyCycle[]

  // Use public view to strip private reflections
  const { data: rawEntries } = await supabase
    .from("public_tracker_entries")
    .select("*")
    .eq("user_id", userId)

  const entriesRaw = (rawEntries ?? []) as TrackerEntry[]
  const weekMap = new Map(allWeeks.map((w) => [w.id, w]))

  const entries = entriesRaw
    .filter((e) => weekMap.has(e.week_id))
    .map((e) => ({ ...e, week: weekMap.get(e.week_id)! }))
    .sort((a, b) => b.week.week_number - a.week.week_number)

  const maxWeek =
    allWeeks.length > 0 ? allWeeks[allWeeks.length - 1].week_number : 0

  return {
    profile: profile as Profile,
    stats: computeStats(entries, maxWeek),
    entries,
  }
}
