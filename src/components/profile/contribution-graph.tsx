"use client"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import type { TrackerEntry, WeeklyCycle } from "@/lib/types/database"

interface ContributionGraphProps {
  entries: (TrackerEntry & { week: WeeklyCycle })[]
  allWeekCount: number
}

function isEntryPartial(entry: TrackerEntry): boolean {
  // Has some content but not submitted
  const goals = (entry.monthly_goals ?? []) as { text: string }[]
  const hasGoals = goals.some((g) => g.text.trim())
  const hasContent =
    entry.accomplishments_this_week != null ||
    entry.plans_next_week != null ||
    entry.squad_sync_rating != null
  return hasGoals || hasContent
}

function formatRange(start: string, end: string) {
  const s = new Date(start + "T00:00:00")
  const e = new Date(end + "T00:00:00")
  const fmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  })
  return `${fmt.format(s)} – ${fmt.format(e)}`
}

export function ContributionGraph({
  entries,
  allWeekCount,
}: ContributionGraphProps) {
  const entryMap = new Map(entries.map((e) => [e.week.week_number, e]))

  // Show up to last 20 weeks
  const maxWeeks = Math.min(allWeekCount, 20)
  const startWeek = Math.max(1, allWeekCount - maxWeeks + 1)

  const squares = []
  for (let w = startWeek; w <= allWeekCount; w++) {
    const entry = entryMap.get(w)
    let level: "empty" | "partial" | "submitted" = "empty"
    if (entry?.submitted_at) {
      level = "submitted"
    } else if (entry && isEntryPartial(entry)) {
      level = "partial"
    }

    squares.push({
      weekNumber: w,
      level,
      entry,
    })
  }

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1">
        {squares.map((sq) => (
          <Tooltip key={sq.weekNumber}>
            <TooltipTrigger
              className={cn(
                "h-4 w-4 shrink-0 rounded-sm transition-colors",
                sq.level === "submitted" && "bg-primary",
                sq.level === "partial" && "bg-primary/30",
                sq.level === "empty" &&
                  "bg-flexoki-base-200 dark:bg-flexoki-base-800"
              )}
            />
            <TooltipContent side="top" className="text-xs">
              <p className="font-medium">Week {sq.weekNumber}</p>
              {sq.entry && (
                <p className="text-muted-foreground">
                  {formatRange(
                    sq.entry.week.start_date,
                    sq.entry.week.end_date
                  )}
                </p>
              )}
              <p>
                {sq.level === "submitted"
                  ? "Submitted"
                  : sq.level === "partial"
                    ? "In progress"
                    : "No entry"}
              </p>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </div>
  )
}
