"use client"

import type { CohortStats } from "@/lib/actions/director"

export function SubmissionBar({ stats }: { stats: CohortStats }) {
  const total = stats.totalStudents
  if (total === 0) return null

  const submittedPct = (stats.submitted / total) * 100
  const inProgressPct = (stats.inProgress / total) * 100
  const notStartedPct = (stats.notStarted / total) * 100

  const allSubmitted = stats.submitted === total

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
        {stats.submitted > 0 && (
          <span className="text-flexoki-green-600 dark:text-flexoki-green-400">
            {Math.round(submittedPct)}% submitted
          </span>
        )}
        {stats.inProgress > 0 && (
          <span className="text-flexoki-yellow-600 dark:text-flexoki-yellow-400">
            {Math.round(inProgressPct)}% in progress
          </span>
        )}
        {stats.notStarted > 0 && (
          <span className="text-flexoki-red-600 dark:text-flexoki-red-400">
            {Math.round(notStartedPct)}% not started
          </span>
        )}
      </div>
      <div
        className={`flex h-2 w-full overflow-hidden rounded-full bg-muted ${
          allSubmitted ? "shadow-[0_0_8px_rgba(var(--flexoki-green-600),0.3)]" : ""
        }`}
      >
        {stats.submitted > 0 && (
          <div
            className="bg-flexoki-green-600 transition-all duration-700 ease-out dark:bg-flexoki-green-400"
            style={{ width: `${submittedPct}%` }}
          />
        )}
        {stats.inProgress > 0 && (
          <div
            className="bg-flexoki-yellow-600 transition-all duration-700 ease-out dark:bg-flexoki-yellow-400"
            style={{ width: `${inProgressPct}%` }}
          />
        )}
        {stats.notStarted > 0 && (
          <div
            className="bg-flexoki-red-600/60 transition-all duration-700 ease-out dark:bg-flexoki-red-400/60"
            style={{ width: `${notStartedPct}%` }}
          />
        )}
      </div>
    </div>
  )
}
