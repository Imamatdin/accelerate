"use client"

import { useState, useRef, useEffect } from "react"
import { Search } from "lucide-react"
import { cn } from "@/lib/utils"

export type FilterMode = "all" | "squad" | "submitted"
export type SortMode = "recent" | "name"

interface SearchFilterBarProps {
  search: string
  onSearchChange: (value: string) => void
  filter: FilterMode
  onFilterChange: (filter: FilterMode) => void
  sort: SortMode
  onSortChange: (sort: SortMode) => void
  hasSquad: boolean
}

const filters: { value: FilterMode; label: string }[] = [
  { value: "all", label: "All" },
  { value: "squad", label: "My Squad" },
  { value: "submitted", label: "Submitted" },
]

export function SearchFilterBar({
  search,
  onSearchChange,
  filter,
  onFilterChange,
  sort,
  onSortChange,
  hasSquad,
}: SearchFilterBarProps) {
  const [placeholder, setPlaceholder] = useState("Search by name...")
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null)

  useEffect(() => {
    if (search.toLowerCase() === "sudo") {
      onSearchChange("")
      setPlaceholder("nice try \ud83d\ude0f")
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setPlaceholder("Search by name..."), 3000)
    }
  }, [search, onSearchChange])

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={placeholder}
            className="h-8 w-48 rounded-md border border-input bg-transparent pl-8 pr-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:w-48"
          />
        </div>
        <div className="flex gap-1">
          {filters.map((f) => {
            if (f.value === "squad" && !hasSquad) return null
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => onFilterChange(f.value)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150",
                  filter === f.value
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {f.label}
              </button>
            )
          })}
        </div>
      </div>
      <select
        value={sort}
        onChange={(e) => onSortChange(e.target.value as SortMode)}
        className="h-8 rounded-md border border-input bg-transparent px-2 text-xs text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        <option value="recent">Most Recent</option>
        <option value="name">Name A-Z</option>
      </select>
    </div>
  )
}
