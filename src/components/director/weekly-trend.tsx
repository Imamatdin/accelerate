"use client"

import type { WeekTrend } from "@/lib/actions/director"

export function WeeklyTrend({
  trend,
  totalStudents,
}: {
  trend: WeekTrend[]
  totalStudents: number
}) {
  if (trend.length === 0) return null

  const maxCount = Math.max(...trend.map((t) => t.submissionCount), 1)

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs font-medium uppercase text-muted-foreground">
        Submission Trend
      </p>
      <div className="mt-3 flex items-end gap-2" style={{ height: 80 }}>
        {trend.map((week) => {
          const height =
            maxCount > 0
              ? Math.max((week.submissionCount / maxCount) * 100, 4)
              : 4

          return (
            <div
              key={week.weekNumber}
              className="flex flex-1 flex-col items-center gap-1"
            >
              <span className="text-[10px] font-medium text-muted-foreground">
                {week.submissionCount}
              </span>
              <div className="flex w-full items-end" style={{ height: 60 }}>
                <div
                  className="w-full rounded-t bg-flexoki-green-600/70 transition-all duration-500 dark:bg-flexoki-green-400/70"
                  style={{ height: `${height}%` }}
                />
              </div>
              <span className="text-[10px] text-muted-foreground">
                W{week.weekNumber}
              </span>
            </div>
          )
        })}
      </div>
      {totalStudents > 0 && (
        <p className="mt-2 text-[10px] text-muted-foreground">
          out of {totalStudents} students
        </p>
      )}
    </div>
  )
}
