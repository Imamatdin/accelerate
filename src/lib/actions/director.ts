"use server"

import { createClient } from "@/lib/supabase/server"
import { countTasks } from "@/lib/utils/count-tasks"
import { tiptapToPlainText } from "@/lib/utils/tiptap-to-text"
import type {
  TrackerEntry,
  Profile,
  WeeklyCycle,
  Squad,
} from "@/lib/types/database"

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function isContentEmpty(content: unknown): boolean {
  if (!content) return true
  if (typeof content !== "object") return true
  const doc = content as {
    type?: string
    content?: { type?: string; content?: unknown[] }[]
  }
  if (doc.type !== "doc") return true
  if (!doc.content || doc.content.length === 0) return true
  if (
    doc.content.length === 1 &&
    doc.content[0].type === "paragraph" &&
    (!doc.content[0].content || doc.content[0].content.length === 0)
  )
    return true
  return false
}

function getCompletionCount(entry: TrackerEntry): number {
  const goals = (entry.monthly_goals ?? []) as {
    text: string
    completed: boolean
  }[]
  const filled = [
    goals.some((g) => g.text.trim()),
    !isContentEmpty(entry.accomplishments_this_week),
    !isContentEmpty(entry.plans_next_week),
    entry.squad_sync_rating !== null,
    !isContentEmpty(entry.meeting_takeaways_squad),
    !isContentEmpty(entry.meeting_takeaways_external),
    !isContentEmpty(entry.self_reflection),
    !isContentEmpty(entry.mindset_reflection),
  ].filter(Boolean).length
  return filled
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type StudentOverview = {
  profile: Profile
  entry: TrackerEntry | null
  completionCount: number
  totalSections: number
  taskProgress: { total: number; checked: number } | null
}

export type CohortStats = {
  totalStudents: number
  submitted: number
  inProgress: number
  notStarted: number
  averageCompletion: number
  attendanceCount: number
}

export type WeekTrend = {
  weekNumber: number
  startDate: string
  endDate: string
  submissionCount: number
  attendanceCount: number
}

export type AttentionSignal = {
  student: Profile
  signalType:
    | "consecutive_misses"
    | "rating_drop"
    | "deadline_risk"
    | "declining_engagement"
  details: string
  severity: "high" | "medium"
}

export type WeeklyDigest = {
  submissionRate: { count: number; total: number; pct: number }
  previousWeekRate: number | null
  attendanceRate: { count: number; total: number; pct: number }
  averageSquadRating: number | null
  previousAvgRating: number | null
  consecutiveMissCount: number
  mostActiveStudents: { name: string; completion: number }[]
}

export type SquadWithMembers = {
  id: string
  name: string
  members: Profile[]
}

export type SquadHealth = {
  squad: Squad
  members: {
    profile: Profile
    status: "submitted" | "in_progress" | "not_started"
    squadRating: number | null
  }[]
  averageRating: number | null
  allSubmitted: boolean
  healthScore: number
}

// ---------------------------------------------------------------------------
// Cohort Overview (existing)
// ---------------------------------------------------------------------------

export async function getCohortOverview(
  weekId: string
): Promise<StudentOverview[]> {
  const supabase = await createClient()

  const { data: profiles, error: profilesError } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "student")
    .order("full_name")

  if (profilesError) throw new Error(profilesError.message)
  if (!profiles || profiles.length === 0) return []

  const { data: entries, error: entriesError } = await supabase
    .from("tracker_entries")
    .select("*")
    .eq("week_id", weekId)

  if (entriesError) throw new Error(entriesError.message)

  const entryByUser = new Map<string, TrackerEntry>()
  for (const e of (entries ?? []) as TrackerEntry[]) {
    entryByUser.set(e.user_id, e)
  }

  const results: StudentOverview[] = (profiles as Profile[]).map((profile) => {
    const entry = entryByUser.get(profile.id) ?? null
    const completionCount = entry ? getCompletionCount(entry) : 0
    const taskProgress = entry
      ? (() => {
          const t = countTasks(entry.plans_next_week)
          return t.total > 0 ? t : null
        })()
      : null

    return { profile, entry, completionCount, totalSections: 8, taskProgress }
  })

  results.sort((a, b) => {
    const aSubmitted = a.entry?.submitted_at ? 1 : 0
    const bSubmitted = b.entry?.submitted_at ? 1 : 0
    if (aSubmitted !== bSubmitted) return bSubmitted - aSubmitted
    if (a.completionCount !== b.completionCount)
      return b.completionCount - a.completionCount
    return a.profile.full_name.localeCompare(b.profile.full_name)
  })

  return results
}

// ---------------------------------------------------------------------------
// Cohort Stats (existing)
// ---------------------------------------------------------------------------

export async function getCohortStats(weekId: string): Promise<CohortStats> {
  const supabase = await createClient()

  const { data: studentProfiles } = await supabase
    .from("profiles")
    .select("id")
    .eq("role", "student")

  const studentIds = new Set(
    (studentProfiles ?? []).map((p: { id: string }) => p.id)
  )
  const total = studentIds.size

  const { data: entries } = await supabase
    .from("tracker_entries")
    .select("*")
    .eq("week_id", weekId)

  const studentEntries = ((entries ?? []) as TrackerEntry[]).filter((e) =>
    studentIds.has(e.user_id)
  )

  const submitted = studentEntries.filter(
    (e) => e.submitted_at !== null
  ).length
  const inProgress = studentEntries.length - submitted
  const notStarted = total - studentEntries.length
  const attendanceCount = studentEntries.filter((e) => e.attended).length

  let averageCompletion = 0
  if (studentEntries.length > 0) {
    const totalCompletion = studentEntries.reduce(
      (sum, e) => sum + getCompletionCount(e),
      0
    )
    averageCompletion =
      Math.round((totalCompletion / studentEntries.length) * 10) / 10
  }

  return {
    totalStudents: total,
    submitted,
    inProgress,
    notStarted,
    averageCompletion,
    attendanceCount,
  }
}

// ---------------------------------------------------------------------------
// Weekly Trend (existing)
// ---------------------------------------------------------------------------

export async function getWeeklyTrend(): Promise<WeekTrend[]> {
  const supabase = await createClient()

  const { data: weeks } = await supabase
    .from("weekly_cycles")
    .select("*")
    .order("week_number", { ascending: false })
    .limit(5)

  if (!weeks || weeks.length === 0) return []

  const weekIds = (weeks as WeeklyCycle[]).map((w) => w.id)

  const { data: entries } = await supabase
    .from("tracker_entries")
    .select("week_id, submitted_at, attended")
    .in("week_id", weekIds)

  const entryMap = new Map<
    string,
    { submissions: number; attendance: number }
  >()
  for (const id of weekIds) {
    entryMap.set(id, { submissions: 0, attendance: 0 })
  }

  for (const e of entries ?? []) {
    const record = entryMap.get(e.week_id as string)
    if (record) {
      if (e.submitted_at) record.submissions++
      if (e.attended) record.attendance++
    }
  }

  return (weeks as WeeklyCycle[])
    .sort((a, b) => a.week_number - b.week_number)
    .map((w) => {
      const record = entryMap.get(w.id)!
      return {
        weekNumber: w.week_number,
        startDate: w.start_date,
        endDate: w.end_date,
        submissionCount: record.submissions,
        attendanceCount: record.attendance,
      }
    })
}

// ---------------------------------------------------------------------------
// Student Full Entry (existing)
// ---------------------------------------------------------------------------

export async function getStudentFullEntry(
  userId: string,
  weekId: string
): Promise<{ entry: TrackerEntry; profile: Profile } | null> {
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single()

  if (!profile) return null

  const { data: entry } = await supabase
    .from("tracker_entries")
    .select("*")
    .eq("user_id", userId)
    .eq("week_id", weekId)
    .single()

  if (!entry) return null

  return { entry: entry as TrackerEntry, profile: profile as Profile }
}

// ---------------------------------------------------------------------------
// Part A: Week Management
// ---------------------------------------------------------------------------

export async function createWeek(data: {
  weekNumber: number
  startDate: string
  endDate: string
  deadline?: string
  isActive: boolean
}) {
  const supabase = await createClient()

  if (data.isActive) {
    await supabase
      .from("weekly_cycles")
      .update({ is_active: false })
      .eq("is_active", true)
  }

  const { data: week, error } = await supabase
    .from("weekly_cycles")
    .insert({
      week_number: data.weekNumber,
      start_date: data.startDate,
      end_date: data.endDate,
      deadline: data.deadline || null,
      is_active: data.isActive,
    })
    .select("*")
    .single()

  if (error) throw new Error(error.message)
  return week as WeeklyCycle
}

export async function updateWeek(
  weekId: string,
  data: {
    weekNumber?: number
    startDate?: string
    endDate?: string
    deadline?: string | null
  }
) {
  const supabase = await createClient()

  const updates: Record<string, unknown> = {}
  if (data.weekNumber !== undefined) updates.week_number = data.weekNumber
  if (data.startDate !== undefined) updates.start_date = data.startDate
  if (data.endDate !== undefined) updates.end_date = data.endDate
  if (data.deadline !== undefined) updates.deadline = data.deadline

  const { error } = await supabase
    .from("weekly_cycles")
    .update(updates)
    .eq("id", weekId)

  if (error) throw new Error(error.message)
}

export async function setActiveWeek(weekId: string) {
  const supabase = await createClient()

  await supabase
    .from("weekly_cycles")
    .update({ is_active: false })
    .eq("is_active", true)

  const { error } = await supabase
    .from("weekly_cycles")
    .update({ is_active: true })
    .eq("id", weekId)

  if (error) throw new Error(error.message)
}

export async function getWeeksWithSubmissions(): Promise<
  (WeeklyCycle & { submissionCount: number })[]
> {
  const supabase = await createClient()

  const { data: weeks } = await supabase
    .from("weekly_cycles")
    .select("*")
    .order("week_number", { ascending: true })

  if (!weeks || weeks.length === 0) return []

  const weekIds = (weeks as WeeklyCycle[]).map((w) => w.id)

  const { data: entries } = await supabase
    .from("tracker_entries")
    .select("week_id, submitted_at")
    .in("week_id", weekIds)

  const countMap = new Map<string, number>()
  for (const e of entries ?? []) {
    if (e.submitted_at) {
      countMap.set(
        e.week_id as string,
        (countMap.get(e.week_id as string) ?? 0) + 1
      )
    }
  }

  return (weeks as WeeklyCycle[]).map((w) => ({
    ...w,
    submissionCount: countMap.get(w.id) ?? 0,
  }))
}

// ---------------------------------------------------------------------------
// Part B: Squad Management
// ---------------------------------------------------------------------------

export async function getSquadsWithMembers(): Promise<SquadWithMembers[]> {
  const supabase = await createClient()

  const { data: squads } = await supabase
    .from("squads")
    .select("*")
    .order("name")

  if (!squads || squads.length === 0) return []

  const { data: members } = await supabase
    .from("squad_members")
    .select("squad_id, user_id")

  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "student")

  const profileMap = new Map<string, Profile>()
  for (const p of (profiles ?? []) as Profile[]) {
    profileMap.set(p.id, p)
  }

  const membersBySquad = new Map<string, Profile[]>()
  for (const m of members ?? []) {
    const profile = profileMap.get(m.user_id as string)
    if (profile) {
      const list = membersBySquad.get(m.squad_id as string) ?? []
      list.push(profile)
      membersBySquad.set(m.squad_id as string, list)
    }
  }

  return (squads as Squad[]).map((s) => ({
    id: s.id,
    name: s.name,
    members: (membersBySquad.get(s.id) ?? []).sort((a, b) =>
      a.full_name.localeCompare(b.full_name)
    ),
  }))
}

export async function getUnassignedStudents(): Promise<Profile[]> {
  const supabase = await createClient()

  const { data: students } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "student")
    .order("full_name")

  const { data: members } = await supabase
    .from("squad_members")
    .select("user_id")

  const assignedIds = new Set(
    (members ?? []).map((m: { user_id: string }) => m.user_id)
  )

  return ((students ?? []) as Profile[]).filter((s) => !assignedIds.has(s.id))
}

export async function createSquad(name: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("squads")
    .insert({ name })
    .select("*")
    .single()

  if (error) throw new Error(error.message)
  return data as Squad
}

export async function renameSquad(squadId: string, name: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from("squads")
    .update({ name })
    .eq("id", squadId)

  if (error) throw new Error(error.message)
}

export async function deleteSquad(squadId: string) {
  const supabase = await createClient()

  // Remove members first
  await supabase.from("squad_members").delete().eq("squad_id", squadId)

  const { error } = await supabase.from("squads").delete().eq("id", squadId)

  if (error) throw new Error(error.message)
}

export async function addSquadMember(squadId: string, userId: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from("squad_members")
    .insert({ squad_id: squadId, user_id: userId })

  if (error) throw new Error(error.message)
}

export async function removeSquadMember(squadId: string, userId: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from("squad_members")
    .delete()
    .eq("squad_id", squadId)
    .eq("user_id", userId)

  if (error) throw new Error(error.message)
}

// ---------------------------------------------------------------------------
// Part C: Attention Signals
// ---------------------------------------------------------------------------

export async function getAttentionSignals(
  activeWeekId: string
): Promise<AttentionSignal[]> {
  const supabase = await createClient()

  const { data: students } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "student")

  if (!students || students.length === 0) return []

  const { data: allWeeks } = await supabase
    .from("weekly_cycles")
    .select("*")
    .order("week_number", { ascending: true })

  if (!allWeeks || allWeeks.length === 0) return []

  const weeks = allWeeks as WeeklyCycle[]
  const weekIds = weeks.map((w) => w.id)

  const { data: allEntries } = await supabase
    .from("tracker_entries")
    .select("*")
    .in("week_id", weekIds)

  const entries = (allEntries ?? []) as TrackerEntry[]

  // Build lookup: userId -> weekId -> entry
  const entryMap = new Map<string, Map<string, TrackerEntry>>()
  for (const e of entries) {
    if (!entryMap.has(e.user_id)) entryMap.set(e.user_id, new Map())
    entryMap.get(e.user_id)!.set(e.week_id, e)
  }

  const activeWeek = weeks.find((w) => w.id === activeWeekId)
  const signals: AttentionSignal[] = []

  for (const student of students as Profile[]) {
    const studentEntries = entryMap.get(student.id) ?? new Map()

    // 1. Consecutive misses (count back from most recent non-active week)
    let consecutiveMisses = 0
    for (let i = weeks.length - 1; i >= 0; i--) {
      const w = weeks[i]
      if (w.id === activeWeekId) continue // skip active week
      const entry = studentEntries.get(w.id)
      if (!entry || !entry.submitted_at) {
        consecutiveMisses++
      } else {
        break
      }
    }
    if (consecutiveMisses >= 2) {
      signals.push({
        student,
        signalType: "consecutive_misses",
        details: `Missed ${consecutiveMisses} consecutive week${consecutiveMisses > 1 ? "s" : ""}`,
        severity: consecutiveMisses >= 3 ? "high" : "medium",
      })
    }

    // 2. Rating drop
    if (weeks.length >= 2) {
      const currentWeekEntry = studentEntries.get(activeWeekId)
      const prevWeek = weeks.find(
        (w) =>
          activeWeek && w.week_number === activeWeek.week_number - 1
      )
      if (prevWeek) {
        const prevEntry = studentEntries.get(prevWeek.id)
        if (
          currentWeekEntry?.squad_sync_rating != null &&
          prevEntry?.squad_sync_rating != null
        ) {
          const drop =
            prevEntry.squad_sync_rating - currentWeekEntry.squad_sync_rating
          if (drop >= 2) {
            signals.push({
              student,
              signalType: "rating_drop",
              details: `Squad rating dropped ${prevEntry.squad_sync_rating} \u2192 ${currentWeekEntry.squad_sync_rating}`,
              severity: "high",
            })
          }
        }
      }
    }

    // 3. Deadline risk
    if (activeWeek?.deadline) {
      const deadlineTime = new Date(activeWeek.deadline).getTime()
      const now = Date.now()
      const hoursUntilDeadline = (deadlineTime - now) / (1000 * 60 * 60)
      if (hoursUntilDeadline > 0 && hoursUntilDeadline <= 24) {
        const entry = studentEntries.get(activeWeekId)
        if (!entry || !entry.submitted_at) {
          signals.push({
            student,
            signalType: "deadline_risk",
            details: `Deadline in ${Math.round(hoursUntilDeadline)}h, ${!entry ? "not started" : "not submitted"}`,
            severity: "medium",
          })
        }
      }
    }

    // 4. Declining engagement (completion decreasing for 2 consecutive weeks)
    if (weeks.length >= 3 && activeWeek) {
      const idx = weeks.findIndex((w) => w.id === activeWeekId)
      if (idx >= 2) {
        const e0 = studentEntries.get(weeks[idx].id)
        const e1 = studentEntries.get(weeks[idx - 1].id)
        const e2 = studentEntries.get(weeks[idx - 2].id)
        if (e0 && e1 && e2) {
          const c0 = getCompletionCount(e0)
          const c1 = getCompletionCount(e1)
          const c2 = getCompletionCount(e2)
          if (c0 < c1 && c1 < c2) {
            signals.push({
              student,
              signalType: "declining_engagement",
              details: `Completion dropped ${c2} \u2192 ${c1} \u2192 ${c0} over 3 weeks`,
              severity: "medium",
            })
          }
        }
      }
    }
  }

  // Sort: high severity first, then alphabetical
  signals.sort((a, b) => {
    if (a.severity !== b.severity)
      return a.severity === "high" ? -1 : 1
    return a.student.full_name.localeCompare(b.student.full_name)
  })

  return signals
}

// ---------------------------------------------------------------------------
// Part D: Weekly Digest
// ---------------------------------------------------------------------------

export async function getWeeklyDigest(
  weekId: string
): Promise<WeeklyDigest> {
  const supabase = await createClient()

  const { data: studentProfiles } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("role", "student")

  const studentIds = new Set(
    (studentProfiles ?? []).map((p: { id: string }) => p.id)
  )
  const total = studentIds.size

  // Current week entries
  const { data: entries } = await supabase
    .from("tracker_entries")
    .select("*")
    .eq("week_id", weekId)

  const studentEntries = ((entries ?? []) as TrackerEntry[]).filter((e) =>
    studentIds.has(e.user_id)
  )

  const submitted = studentEntries.filter(
    (e) => e.submitted_at !== null
  ).length
  const attendanceCount = studentEntries.filter((e) => e.attended).length

  // Squad ratings
  const ratings = studentEntries
    .map((e) => e.squad_sync_rating)
    .filter((r): r is number => r !== null)
  const averageSquadRating =
    ratings.length > 0
      ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) /
        10
      : null

  // Previous week comparison
  const { data: currentWeek } = await supabase
    .from("weekly_cycles")
    .select("week_number")
    .eq("id", weekId)
    .single()

  let previousWeekRate: number | null = null
  let previousAvgRating: number | null = null

  if (currentWeek) {
    const { data: prevWeek } = await supabase
      .from("weekly_cycles")
      .select("id")
      .eq("week_number", (currentWeek as WeeklyCycle).week_number - 1)
      .single()

    if (prevWeek) {
      const { data: prevEntries } = await supabase
        .from("tracker_entries")
        .select("user_id, submitted_at, squad_sync_rating")
        .eq("week_id", (prevWeek as { id: string }).id)

      const prevStudentEntries = (prevEntries ?? []).filter(
        (e: { user_id: string }) => studentIds.has(e.user_id)
      )
      const prevSubmitted = prevStudentEntries.filter(
        (e: { submitted_at: string | null }) => e.submitted_at !== null
      ).length
      previousWeekRate =
        total > 0 ? Math.round((prevSubmitted / total) * 100) : 0

      const prevRatings = prevStudentEntries
        .map((e: { squad_sync_rating: number | null }) => e.squad_sync_rating)
        .filter((r: number | null): r is number => r !== null)
      previousAvgRating =
        prevRatings.length > 0
          ? Math.round(
              (prevRatings.reduce((a: number, b: number) => a + b, 0) /
                prevRatings.length) *
                10
            ) / 10
          : null
    }
  }

  // Consecutive miss count
  const { data: allWeeks } = await supabase
    .from("weekly_cycles")
    .select("*")
    .order("week_number", { ascending: true })

  const weeks = (allWeeks ?? []) as WeeklyCycle[]
  const weekIds = weeks.map((w) => w.id)

  const { data: allEntries } = await supabase
    .from("tracker_entries")
    .select("user_id, week_id, submitted_at")
    .in("week_id", weekIds)

  const entryLookup = new Map<string, Set<string>>()
  for (const e of allEntries ?? []) {
    if (e.submitted_at) {
      if (!entryLookup.has(e.user_id as string))
        entryLookup.set(e.user_id as string, new Set())
      entryLookup.get(e.user_id as string)!.add(e.week_id as string)
    }
  }

  let consecutiveMissCount = 0
  for (const sp of studentProfiles ?? []) {
    const submittedWeeks = entryLookup.get(sp.id) ?? new Set()
    let misses = 0
    for (let i = weeks.length - 1; i >= 0; i--) {
      if (weeks[i].id === weekId) continue
      if (!submittedWeeks.has(weeks[i].id)) {
        misses++
      } else {
        break
      }
    }
    if (misses >= 2) consecutiveMissCount++
  }

  // Most active students
  const profileMap = new Map(
    (studentProfiles ?? []).map((p: { id: string; full_name: string }) => [
      p.id,
      p.full_name,
    ])
  )
  const completions = studentEntries.map((e) => ({
    name: profileMap.get(e.user_id) ?? "Unknown",
    completion: getCompletionCount(e),
  }))
  completions.sort((a, b) => b.completion - a.completion)
  const mostActiveStudents = completions.slice(0, 3)

  return {
    submissionRate: {
      count: submitted,
      total,
      pct: total > 0 ? Math.round((submitted / total) * 100) : 0,
    },
    previousWeekRate,
    attendanceRate: {
      count: attendanceCount,
      total,
      pct: total > 0 ? Math.round((attendanceCount / total) * 100) : 0,
    },
    averageSquadRating,
    previousAvgRating,
    consecutiveMissCount,
    mostActiveStudents,
  }
}

// ---------------------------------------------------------------------------
// Part E: Squad Health
// ---------------------------------------------------------------------------

export async function getSquadHealth(
  weekId: string
): Promise<SquadHealth[]> {
  const supabase = await createClient()

  const { data: squads } = await supabase
    .from("squads")
    .select("*")
    .order("name")

  if (!squads || squads.length === 0) return []

  const { data: members } = await supabase
    .from("squad_members")
    .select("squad_id, user_id")

  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "student")

  const { data: entries } = await supabase
    .from("tracker_entries")
    .select("*")
    .eq("week_id", weekId)

  const profileMap = new Map<string, Profile>()
  for (const p of (profiles ?? []) as Profile[]) {
    profileMap.set(p.id, p)
  }

  const entryMap = new Map<string, TrackerEntry>()
  for (const e of (entries ?? []) as TrackerEntry[]) {
    entryMap.set(e.user_id, e)
  }

  const membersBySquad = new Map<string, string[]>()
  for (const m of members ?? []) {
    const list = membersBySquad.get(m.squad_id as string) ?? []
    list.push(m.user_id as string)
    membersBySquad.set(m.squad_id as string, list)
  }

  const results: SquadHealth[] = (squads as Squad[]).map((squad) => {
    const memberIds = membersBySquad.get(squad.id) ?? []
    const squadMembers = memberIds
      .map((userId) => {
        const profile = profileMap.get(userId)
        if (!profile) return null
        const entry = entryMap.get(userId)
        let status: "submitted" | "in_progress" | "not_started" = "not_started"
        if (entry?.submitted_at) status = "submitted"
        else if (entry) status = "in_progress"

        return {
          profile,
          status,
          squadRating: entry?.squad_sync_rating ?? null,
        }
      })
      .filter(
        (m): m is NonNullable<typeof m> => m !== null
      )

    const ratings = squadMembers
      .map((m) => m.squadRating)
      .filter((r): r is number => r !== null)

    const averageRating =
      ratings.length > 0
        ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) /
          10
        : null

    const submittedCount = squadMembers.filter(
      (m) => m.status === "submitted"
    ).length
    const allSubmitted =
      squadMembers.length > 0 && submittedCount === squadMembers.length

    // Health score: (avgRating/7 * 50) + (submitted/total * 50)
    const ratingPart = averageRating !== null ? (averageRating / 7) * 50 : 25
    const submissionPart =
      squadMembers.length > 0
        ? (submittedCount / squadMembers.length) * 50
        : 0
    const healthScore = Math.round(ratingPart + submissionPart)

    return {
      squad,
      members: squadMembers.sort((a, b) =>
        a.profile.full_name.localeCompare(b.profile.full_name)
      ),
      averageRating,
      allSubmitted,
      healthScore,
    }
  })

  // Sort by health score ascending (worst first)
  results.sort((a, b) => a.healthScore - b.healthScore)

  return results
}

// ---------------------------------------------------------------------------
// Part F: CSV Export
// ---------------------------------------------------------------------------

export async function exportWeekCSV(weekId: string): Promise<{
  csv: string
  weekNumber: number
}> {
  const supabase = await createClient()

  const { data: week } = await supabase
    .from("weekly_cycles")
    .select("week_number")
    .eq("id", weekId)
    .single()

  const { data: students } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "student")
    .order("full_name")

  const { data: entries } = await supabase
    .from("tracker_entries")
    .select("*")
    .eq("week_id", weekId)

  const { data: members } = await supabase
    .from("squad_members")
    .select("squad_id, user_id")

  const { data: squads } = await supabase.from("squads").select("id, name")

  const entryMap = new Map<string, TrackerEntry>()
  for (const e of (entries ?? []) as TrackerEntry[]) {
    entryMap.set(e.user_id, e)
  }

  const squadMap = new Map<string, string>()
  for (const s of squads ?? []) {
    squadMap.set(s.id as string, s.name as string)
  }

  const userSquadMap = new Map<string, string>()
  for (const m of members ?? []) {
    const squadName = squadMap.get(m.squad_id as string)
    if (squadName) userSquadMap.set(m.user_id as string, squadName)
  }

  const weekNumber = (week as WeeklyCycle)?.week_number ?? 0

  const escapeCSV = (val: string): string => {
    if (val.includes(",") || val.includes('"') || val.includes("\n")) {
      return `"${val.replace(/"/g, '""')}"`
    }
    return val
  }

  const headers = [
    "Name",
    "Email",
    "Squad",
    "Attended",
    "Submitted",
    "Submission Date",
    "Accelerate Goal",
    "Monthly Goals",
    "Accomplishments",
    "Plans Next Week",
    "Squad Sync Rating",
    "Squad Takeaways",
    "External Meeting Takeaways",
    "Self Reflection",
    "Mindset",
    "Reflection Public",
  ]

  const rows: string[] = [headers.map(escapeCSV).join(",")]

  for (const student of (students ?? []) as Profile[]) {
    const entry = entryMap.get(student.id)
    const squad = userSquadMap.get(student.id) ?? ""

    const goals = (entry?.monthly_goals ?? []) as {
      text: string
      completed: boolean
    }[]
    const goalsText = goals
      .filter((g) => g.text.trim())
      .map((g) => `${g.completed ? "[x]" : "[ ]"} ${g.text}`)
      .join("; ")

    const row = [
      student.full_name,
      student.email,
      squad,
      entry?.attended ? "Yes" : "No",
      entry?.submitted_at ? "Yes" : "No",
      entry?.submitted_at
        ? new Date(entry.submitted_at).toISOString().split("T")[0]
        : "",
      student.accelerate_goal ?? "",
      goalsText,
      tiptapToPlainText(entry?.accomplishments_this_week),
      tiptapToPlainText(entry?.plans_next_week),
      entry?.squad_sync_rating?.toString() ?? "",
      tiptapToPlainText(entry?.meeting_takeaways_squad),
      tiptapToPlainText(entry?.meeting_takeaways_external),
      tiptapToPlainText(entry?.self_reflection),
      tiptapToPlainText(entry?.mindset_reflection),
      entry?.reflection_is_private === false ? "Yes" : "No",
    ]

    rows.push(row.map(escapeCSV).join(","))
  }

  return { csv: rows.join("\n"), weekNumber }
}
