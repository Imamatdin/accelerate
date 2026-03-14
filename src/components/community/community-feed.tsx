"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { WeekSelector } from "@/components/tracker/week-selector"
import {
  SearchFilterBar,
  type FilterMode,
  type SortMode,
} from "./search-filter-bar"
import { EntryCard } from "./entry-card"
import { EntryDetail } from "./entry-detail"
import type { TrackerEntry, WeeklyCycle, Profile } from "@/lib/types/database"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface CommunityFeedProps {
  entries: (TrackerEntry & { profile: Profile })[]
  weeks: WeeklyCycle[]
  currentWeekId: string
  activeWeekId: string | null
  squadMemberIds: string[]
  currentUserId: string
}

export function CommunityFeed({
  entries,
  weeks,
  currentWeekId,
  activeWeekId,
  squadMemberIds,
}: CommunityFeedProps) {
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<FilterMode>("all")
  const [sort, setSort] = useState<SortMode>("recent")
  const [selectedEntry, setSelectedEntry] = useState<
    (TrackerEntry & { profile: Profile }) | null
  >(null)

  const hasSquad = squadMemberIds.length > 0

  const filtered = useMemo(() => {
    let result = [...entries]

    // Search
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(
        (e) =>
          e.profile.full_name.toLowerCase().includes(q) ||
          (e.profile.accelerate_goal ?? "").toLowerCase().includes(q)
      )
    }

    // Filter
    if (filter === "squad") {
      result = result.filter((e) => squadMemberIds.includes(e.user_id))
    } else if (filter === "submitted") {
      result = result.filter((e) => e.submitted_at !== null)
    }

    // Sort
    if (sort === "name") {
      result.sort((a, b) =>
        a.profile.full_name.localeCompare(b.profile.full_name)
      )
    } else {
      result.sort(
        (a, b) =>
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      )
    }

    return result
  }, [entries, search, filter, sort, squadMemberIds])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Community</h1>
        <p className="mt-1 text-muted-foreground">
          See what your peers are working on
        </p>
        <div className="mt-3">
          <WeekSelector
            weeks={weeks}
            currentWeekId={currentWeekId}
            activeWeekId={activeWeekId}
          />
        </div>
      </div>

      {/* Filters */}
      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        filter={filter}
        onFilterChange={setFilter}
        sort={sort}
        onSortChange={setSort}
        hasSquad={hasSquad}
      />

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="py-12 text-center">
          {entries.length === 0 ? (
            <div className="space-y-2">
              <p className="text-muted-foreground">
                No one has started their tracker for this week yet. Be the
                first!
              </p>
              <Link
                href="/dashboard"
                className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
              >
                Go to My Week
              </Link>
            </div>
          ) : filter === "squad" && !hasSquad ? (
            <p className="text-muted-foreground">
              You&apos;re not in a squad yet. Ask your director to assign you.
            </p>
          ) : (
            <div className="space-y-2">
              <p className="text-muted-foreground">
                No students match your search.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("")
                  setFilter("all")
                }}
                className="text-sm text-primary hover:underline"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((entry) => (
            <EntryCard
              key={entry.id}
              entry={entry}
              onClick={() => setSelectedEntry(entry)}
            />
          ))}
        </div>
      )}

      {/* Detail panel */}
      {selectedEntry && (
        <EntryDetail
          entry={selectedEntry}
          onClose={() => setSelectedEntry(null)}
        />
      )}
    </div>
  )
}
