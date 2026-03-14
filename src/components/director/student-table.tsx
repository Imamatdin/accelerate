"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { Search, CheckCircle, Clock, XCircle } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { relativeTime } from "@/lib/utils/relative-time"
import type { StudentOverview } from "@/lib/actions/director"

const AVATAR_COLORS = [
  "bg-flexoki-cyan-600/15 text-flexoki-cyan-600 dark:bg-flexoki-cyan-400/15 dark:text-flexoki-cyan-400",
  "bg-flexoki-purple-600/15 text-flexoki-purple-600 dark:bg-flexoki-purple-400/15 dark:text-flexoki-purple-400",
  "bg-flexoki-blue-600/15 text-flexoki-blue-600 dark:bg-flexoki-blue-400/15 dark:text-flexoki-blue-400",
  "bg-flexoki-green-600/15 text-flexoki-green-600 dark:bg-flexoki-green-400/15 dark:text-flexoki-green-400",
  "bg-flexoki-orange-600/15 text-flexoki-orange-600 dark:bg-flexoki-orange-400/15 dark:text-flexoki-orange-400",
]

function hashName(name: string): number {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash << 5) - hash + name.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

type FilterType = "all" | "submitted" | "in_progress" | "not_started" | "not_attended"
type SortType = "status" | "name" | "completion" | "updated"

const FILTERS: { value: FilterType; label: string }[] = [
  { value: "all", label: "All" },
  { value: "submitted", label: "Submitted" },
  { value: "in_progress", label: "In Progress" },
  { value: "not_started", label: "Not Started" },
  { value: "not_attended", label: "Not Attended" },
]

const SORTS: { value: SortType; label: string }[] = [
  { value: "status", label: "Status" },
  { value: "name", label: "Name A-Z" },
  { value: "completion", label: "Completion %" },
  { value: "updated", label: "Last Updated" },
]

interface StudentTableProps {
  students: StudentOverview[]
  onViewStudent: (userId: string) => void
}

export function StudentTable({ students, onViewStudent }: StudentTableProps) {
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<FilterType>("all")
  const [sort, setSort] = useState<SortType>("status")

  const filtered = useMemo(() => {
    let result = students

    // Search
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(
        (s) =>
          s.profile.full_name.toLowerCase().includes(q) ||
          (s.profile.accelerate_goal?.toLowerCase().includes(q) ?? false)
      )
    }

    // Filter
    if (filter === "submitted") {
      result = result.filter((s) => s.entry?.submitted_at)
    } else if (filter === "in_progress") {
      result = result.filter((s) => s.entry && !s.entry.submitted_at)
    } else if (filter === "not_started") {
      result = result.filter((s) => !s.entry)
    } else if (filter === "not_attended") {
      result = result.filter((s) => !s.entry?.attended)
    }

    // Sort
    result = [...result].sort((a, b) => {
      if (sort === "name") {
        return a.profile.full_name.localeCompare(b.profile.full_name)
      }
      if (sort === "completion") {
        return b.completionCount - a.completionCount
      }
      if (sort === "updated") {
        const aTime = a.entry?.updated_at ?? ""
        const bTime = b.entry?.updated_at ?? ""
        return bTime.localeCompare(aTime)
      }
      // Default: status sort (submitted first, then completion, then name)
      const aSubmitted = a.entry?.submitted_at ? 1 : 0
      const bSubmitted = b.entry?.submitted_at ? 1 : 0
      if (aSubmitted !== bSubmitted) return bSubmitted - aSubmitted
      if (a.completionCount !== b.completionCount)
        return b.completionCount - a.completionCount
      return a.profile.full_name.localeCompare(b.profile.full_name)
    })

    return result
  }, [students, search, filter, sort])

  return (
    <div>
      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search students..."
            className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm outline-none transition-colors focus:border-primary sm:w-64"
          />
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 overflow-x-auto">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setFilter(f.value)}
                className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  filter === f.value
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortType)}
            className="h-8 rounded-md border border-border bg-background px-2 text-xs outline-none"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results count */}
      <p className="mt-3 text-xs text-muted-foreground">
        {filtered.length} student{filtered.length !== 1 ? "s" : ""}
      </p>

      {/* Desktop Table */}
      <div className="mt-3 hidden md:block">
        <div className="rounded-xl border border-border">
          {filtered.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">
              No students match your filters.
            </p>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Student</th>
                  <th className="px-4 py-3 font-medium">Goal</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Completion</th>
                  <th className="px-4 py-3 font-medium">Squad</th>
                  <th className="px-4 py-3 font-medium">Updated</th>
                  <th className="px-4 py-3 font-medium" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((student) => (
                  <StudentRow
                    key={student.profile.id}
                    student={student}
                    onView={() => onViewStudent(student.profile.id)}
                  />
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="mt-3 space-y-2 md:hidden">
        {filtered.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted-foreground">
            No students match your filters.
          </p>
        ) : (
          filtered.map((student) => (
            <StudentCard
              key={student.profile.id}
              student={student}
              onView={() => onViewStudent(student.profile.id)}
            />
          ))
        )}
      </div>
    </div>
  )
}

function StudentRow({
  student,
  onView,
}: {
  student: StudentOverview
  onView: () => void
}) {
  const { profile, entry, completionCount, totalSections } = student
  const initials = profile.full_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  const colorClass =
    AVATAR_COLORS[hashName(profile.full_name) % AVATAR_COLORS.length]

  const completionPct = Math.round((completionCount / totalSections) * 100)

  return (
    <tr className="border-b border-border last:border-b-0 transition-colors hover:bg-muted/30">
      <td className="px-4 py-3">
        <Link
          href={`/dashboard/community/${profile.id}`}
          className="flex items-center gap-2.5 hover:underline"
        >
          <Avatar className="h-8 w-8">
            {profile.avatar_url && (
              <AvatarImage src={profile.avatar_url} alt={profile.full_name} />
            )}
            <AvatarFallback
              className={`text-[10px] font-medium ${colorClass}`}
            >
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium">{profile.full_name}</span>
        </Link>
      </td>
      <td className="max-w-[200px] px-4 py-3">
        <p className="truncate text-sm text-muted-foreground">
          {profile.accelerate_goal || "—"}
        </p>
      </td>
      <td className="px-4 py-3">
        <StatusBadge entry={entry} />
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-sm tabular-nums">
            {completionCount}/{totalSections}
          </span>
          <div className="h-1.5 w-14 overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full rounded-full transition-all ${
                entry?.submitted_at
                  ? "bg-flexoki-green-600 dark:bg-flexoki-green-400"
                  : entry
                    ? "bg-flexoki-yellow-600 dark:bg-flexoki-yellow-400"
                    : "bg-muted-foreground/30"
              }`}
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        {entry?.squad_sync_rating ? (
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs font-medium">
            {entry.squad_sync_rating}
          </span>
        ) : (
          <span className="text-sm text-muted-foreground">—</span>
        )}
      </td>
      <td className="px-4 py-3">
        <span className="text-sm text-muted-foreground">
          {entry ? relativeTime(entry.updated_at) : "—"}
        </span>
      </td>
      <td className="px-4 py-3">
        {entry && (
          <Button variant="ghost" size="sm" onClick={onView}>
            View
          </Button>
        )}
      </td>
    </tr>
  )
}

function StudentCard({
  student,
  onView,
}: {
  student: StudentOverview
  onView: () => void
}) {
  const { profile, entry, completionCount, totalSections } = student
  const initials = profile.full_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  const colorClass =
    AVATAR_COLORS[hashName(profile.full_name) % AVATAR_COLORS.length]

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-3">
        <Link href={`/dashboard/community/${profile.id}`}>
          <Avatar className="h-9 w-9">
            {profile.avatar_url && (
              <AvatarImage src={profile.avatar_url} alt={profile.full_name} />
            )}
            <AvatarFallback
              className={`text-xs font-medium ${colorClass}`}
            >
              {initials}
            </AvatarFallback>
          </Avatar>
        </Link>
        <div className="min-w-0 flex-1">
          <Link
            href={`/dashboard/community/${profile.id}`}
            className="text-sm font-medium hover:underline"
          >
            {profile.full_name}
          </Link>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>
              {completionCount}/{totalSections} sections
            </span>
          </div>
        </div>
        <StatusBadge entry={entry} />
      </div>
      {entry && (
        <div className="mt-3 flex justify-end">
          <Button variant="ghost" size="sm" onClick={onView}>
            View
          </Button>
        </div>
      )}
    </div>
  )
}

function StatusBadge({ entry }: { entry: StudentOverview["entry"] }) {
  if (!entry) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-flexoki-red-600/10 px-2 py-0.5 text-[10px] font-medium text-flexoki-red-600 dark:bg-flexoki-red-400/10 dark:text-flexoki-red-400">
        <XCircle className="h-3 w-3" />
        Not Started
      </span>
    )
  }
  if (entry.submitted_at) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-flexoki-green-600/10 px-2 py-0.5 text-[10px] font-medium text-flexoki-green-600 dark:bg-flexoki-green-400/10 dark:text-flexoki-green-400">
        <CheckCircle className="h-3 w-3" />
        Submitted
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-flexoki-yellow-600/10 px-2 py-0.5 text-[10px] font-medium text-flexoki-yellow-600 dark:bg-flexoki-yellow-400/10 dark:text-flexoki-yellow-400">
      <Clock className="h-3 w-3" />
      In Progress
    </span>
  )
}
