"use server"

import { createClient } from "@/lib/supabase/server"
import type { TrackerEntry, WeeklyCycle, Profile } from "@/lib/types/database"

export async function getAllWeeks(): Promise<WeeklyCycle[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("weekly_cycles")
    .select("*")
    .order("week_number", { ascending: true })

  if (error) throw new Error(error.message)
  return (data as WeeklyCycle[]) ?? []
}

export async function getOrCreateEntry(
  userId: string,
  weekId: string
): Promise<TrackerEntry> {
  const supabase = await createClient()

  // Try to fetch existing entry
  const { data: existing } = await supabase
    .from("tracker_entries")
    .select("*")
    .eq("user_id", userId)
    .eq("week_id", weekId)
    .single()

  if (existing) return existing as TrackerEntry

  // Get the target week
  const { data: targetWeek } = await supabase
    .from("weekly_cycles")
    .select("*")
    .eq("id", weekId)
    .single()

  let carryGoals: unknown[] = []
  let carryAccomplishments: unknown | null = null

  if (targetWeek) {
    // Find previous week's entry
    const { data: prevWeek } = await supabase
      .from("weekly_cycles")
      .select("*")
      .eq("week_number", (targetWeek as WeeklyCycle).week_number - 1)
      .single()

    if (prevWeek) {
      const { data: prevEntry } = await supabase
        .from("tracker_entries")
        .select("monthly_goals, plans_next_week")
        .eq("user_id", userId)
        .eq("week_id", (prevWeek as WeeklyCycle).id)
        .single()

      if (prevEntry) {
        // Carry forward plans_next_week → accomplishments_this_week
        if (prevEntry.plans_next_week) {
          carryAccomplishments = prevEntry.plans_next_week
        }

        // Carry forward monthly goals
        if (
          prevEntry.monthly_goals &&
          Array.isArray(prevEntry.monthly_goals) &&
          prevEntry.monthly_goals.length > 0
        ) {
          const prevMonth = new Date(
            (prevWeek as WeeklyCycle).start_date + "T00:00:00"
          ).getMonth()
          const currMonth = new Date(
            (targetWeek as WeeklyCycle).start_date + "T00:00:00"
          ).getMonth()

          if (prevMonth === currMonth) {
            carryGoals = prevEntry.monthly_goals as unknown[]
          } else {
            // New month: carry text but reset completion
            carryGoals = (
              prevEntry.monthly_goals as { text: string; completed: boolean }[]
            ).map((g) => ({
              text: g.text,
              completed: false,
            }))
          }
        }
      }
    }
  }

  const { data: newEntry, error } = await supabase
    .from("tracker_entries")
    .insert({
      user_id: userId,
      week_id: weekId,
      monthly_goals: carryGoals,
      accomplishments_this_week: carryAccomplishments,
    })
    .select("*")
    .single()

  if (error) throw new Error(error.message)
  return newEntry as TrackerEntry
}

export async function getPreviousWeekEntry(
  userId: string,
  currentWeekId: string
): Promise<{
  monthly_goals: unknown[]
  plans_next_week: unknown | null
  accomplishments_this_week: unknown | null
} | null> {
  const supabase = await createClient()

  const { data: currentWeek } = await supabase
    .from("weekly_cycles")
    .select("week_number")
    .eq("id", currentWeekId)
    .single()

  if (!currentWeek) return null

  const { data: prevWeek } = await supabase
    .from("weekly_cycles")
    .select("id")
    .eq("week_number", (currentWeek as WeeklyCycle).week_number - 1)
    .single()

  if (!prevWeek) return null

  const { data: entry } = await supabase
    .from("tracker_entries")
    .select("monthly_goals, plans_next_week, accomplishments_this_week")
    .eq("user_id", userId)
    .eq("week_id", (prevWeek as { id: string }).id)
    .single()

  if (!entry) return null

  return {
    monthly_goals: (entry.monthly_goals as unknown[]) ?? [],
    plans_next_week: entry.plans_next_week,
    accomplishments_this_week: entry.accomplishments_this_week,
  }
}

const ALLOWED_FIELDS = [
  "monthly_goals",
  "accomplishments_this_week",
  "plans_next_week",
  "squad_sync_rating",
  "meeting_takeaways_squad",
  "meeting_takeaways_external",
  "self_reflection",
  "mindset_reflection",
  "reflection_is_private",
  "attended",
]

export async function updateEntry(
  entryId: string,
  field: string,
  value: unknown
) {
  if (!ALLOWED_FIELDS.includes(field)) {
    throw new Error(`Field "${field}" is not allowed`)
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("tracker_entries")
    .update({ [field]: value, updated_at: new Date().toISOString() })
    .eq("id", entryId)

  if (error) throw new Error(error.message)
}

export async function updateProfile(
  userId: string,
  updates: Partial<Pick<Profile, "accelerate_goal" | "full_name">>
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user || user.id !== userId) {
    throw new Error("Unauthorized")
  }

  const { error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", userId)

  if (error) throw new Error(error.message)
}

export async function submitEntry(entryId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("tracker_entries")
    .update({ submitted_at: new Date().toISOString() })
    .eq("id", entryId)
    .select("*")
    .single()

  if (error) throw new Error(error.message)
  return data as TrackerEntry
}

export async function countUserSubmissions(userId: string): Promise<number> {
  const supabase = await createClient()
  const { count } = await supabase
    .from("tracker_entries")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .not("submitted_at", "is", null)

  return count ?? 0
}

export async function unsubmitEntry(entryId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("tracker_entries")
    .update({ submitted_at: null })
    .eq("id", entryId)
    .select("*")
    .single()

  if (error) throw new Error(error.message)
  return data as TrackerEntry
}
