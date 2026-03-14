"use client"

import { useRouter, usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { WeeklyCycle } from "@/lib/types/database"

interface WeekSelectorProps {
  weeks: WeeklyCycle[]
  currentWeekId: string
  activeWeekId: string | null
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

export function WeekSelector({
  weeks,
  currentWeekId,
  activeWeekId,
}: WeekSelectorProps) {
  const router = useRouter()
  const pathname = usePathname()

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
      {weeks.map((week) => {
        const isSelected = week.id === currentWeekId
        const isActive = week.id === activeWeekId

        return (
          <Tooltip key={week.id}>
            <TooltipTrigger
              onClick={() => router.push(`${pathname}?week=${week.id}`)}
              className={cn(
                "relative flex h-8 min-w-[2.5rem] items-center justify-center rounded-md px-2.5 text-sm font-medium transition-colors duration-150",
                isSelected
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              W{week.week_number}
              {isActive && (
                <span
                  className={cn(
                    "absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full",
                    isSelected
                      ? "bg-flexoki-green-400"
                      : "bg-flexoki-green-600 dark:bg-flexoki-green-400"
                  )}
                />
              )}
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Week {week.week_number}: {formatRange(week.start_date, week.end_date)}
            </TooltipContent>
          </Tooltip>
        )
      })}
    </div>
  )
}
