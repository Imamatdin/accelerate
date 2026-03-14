"use client"

import Link from "next/link"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { tiptapToPlainText } from "@/lib/utils/tiptap-to-text"
import { relativeTime } from "@/lib/utils/relative-time"
import { countTasks } from "@/lib/utils/count-tasks"
import type { TrackerEntry, Profile } from "@/lib/types/database"

interface EntryCardProps {
  entry: TrackerEntry & { profile: Profile }
  onClick: () => void
}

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

export function EntryCard({ entry, onClick }: EntryCardProps) {
  const { profile } = entry
  const initials = profile.full_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  const colorClass =
    AVATAR_COLORS[hashName(profile.full_name) % AVATAR_COLORS.length]

  const accomplishmentsText = tiptapToPlainText(
    entry.accomplishments_this_week
  )
  const preview = accomplishmentsText
    ? accomplishmentsText.length > 150
      ? accomplishmentsText.slice(0, 150) + "..."
      : accomplishmentsText
    : null

  const goals = (entry.monthly_goals ?? []) as {
    text: string
    completed: boolean
  }[]
  const goalsWithText = goals.filter((g) => g.text.trim())
  const completedGoals = goalsWithText.filter((g) => g.completed).length

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-xl border border-border bg-card p-5 text-left transition-all duration-150 hover:-translate-y-px hover:border-primary/30 hover:shadow-md"
    >
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href={`/dashboard/community/${profile.id}`}
          onClick={(e) => e.stopPropagation()}
          className="shrink-0"
        >
          <Avatar className="h-9 w-9 transition-opacity hover:opacity-80">
            {profile.avatar_url && (
              <AvatarImage src={profile.avatar_url} alt={profile.full_name} />
            )}
            <AvatarFallback className={`text-xs font-medium ${colorClass}`}>
              {initials}
            </AvatarFallback>
          </Avatar>
        </Link>
        <div className="min-w-0 flex-1">
          <Link
            href={`/dashboard/community/${profile.id}`}
            onClick={(e) => e.stopPropagation()}
            className="truncate text-sm font-medium hover:underline"
          >
            {profile.full_name}
          </Link>
          {profile.accelerate_goal && (
            <p className="truncate text-xs text-muted-foreground">
              {profile.accelerate_goal}
            </p>
          )}
        </div>
        {entry.submitted_at ? (
          <span className="shrink-0 rounded-full bg-flexoki-green-600/10 px-2 py-0.5 text-[10px] font-medium text-flexoki-green-600 dark:bg-flexoki-green-400/10 dark:text-flexoki-green-400">
            Submitted
          </span>
        ) : (
          <span className="shrink-0 rounded-full bg-flexoki-yellow-600/10 px-2 py-0.5 text-[10px] font-medium text-flexoki-yellow-600 dark:bg-flexoki-yellow-400/10 dark:text-flexoki-yellow-400">
            In Progress
          </span>
        )}
      </div>

      {/* Accomplishments preview */}
      <div className="mt-3">
        {preview ? (
          <p className="text-sm leading-relaxed text-foreground/80">
            {preview}
          </p>
        ) : (
          <p className="text-sm italic text-muted-foreground">
            No accomplishments logged yet
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
        {goalsWithText.length > 0 && (
          <span>
            {completedGoals}/{goalsWithText.length} goals
          </span>
        )}
        {(() => {
          const t = countTasks(entry.plans_next_week)
          if (t.total === 0) return null
          return (
            <span>
              {t.checked}/{t.total} tasks
            </span>
          )
        })()}
        {entry.squad_sync_rating && (
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[10px] font-medium">
            {entry.squad_sync_rating}
          </span>
        )}
        <span className="ml-auto">
          {relativeTime(entry.updated_at)}
        </span>
      </div>
    </button>
  )
}
