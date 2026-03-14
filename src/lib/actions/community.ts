"use server"

import { createClient } from "@/lib/supabase/server"
import type { TrackerEntry, Profile } from "@/lib/types/database"

export type CommunityEntry = TrackerEntry & { profile: Profile }

export async function getCommunityEntries(
  weekId: string,
  currentUserId: string
): Promise<CommunityEntry[]> {
  const supabase = await createClient()

  // Fetch entries via the public view (strips private reflections)
  const { data: entries, error } = await supabase
    .from("public_tracker_entries")
    .select("*")
    .eq("week_id", weekId)
    .neq("user_id", currentUserId)

  if (error || !entries) return []

  // Fetch profiles for these users
  const userIds = entries.map((e) => (e as TrackerEntry).user_id)
  if (userIds.length === 0) return []

  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .in("id", userIds)
    .eq("role", "student")

  if (!profiles) return []

  const profileMap = new Map(
    (profiles as Profile[]).map((p) => [p.id, p])
  )

  return entries
    .filter((e) => profileMap.has((e as TrackerEntry).user_id))
    .map((e) => ({
      ...(e as TrackerEntry),
      profile: profileMap.get((e as TrackerEntry).user_id)!,
    }))
    .sort((a, b) => {
      // Submitted first, then by updated_at desc
      if (a.submitted_at && !b.submitted_at) return -1
      if (!a.submitted_at && b.submitted_at) return 1
      return (
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      )
    })
}

export async function getSquadMemberIds(
  userId: string
): Promise<string[]> {
  const supabase = await createClient()

  // Find squads the user belongs to
  const { data: memberships } = await supabase
    .from("squad_members")
    .select("squad_id")
    .eq("user_id", userId)

  if (!memberships || memberships.length === 0) return []

  const squadIds = memberships.map((m) => m.squad_id)

  // Find all members of those squads
  const { data: members } = await supabase
    .from("squad_members")
    .select("user_id")
    .in("squad_id", squadIds)
    .neq("user_id", userId)

  return (members ?? []).map((m) => m.user_id)
}
