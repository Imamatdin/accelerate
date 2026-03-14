"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { X, Lock, ExternalLink } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { countTasks } from "@/lib/utils/count-tasks"
import { getStudentFullEntry } from "@/lib/actions/director"
import type { TrackerEntry, Profile } from "@/lib/types/database"

const TiptapEditor = dynamic(
  () =>
    import("@/components/editor/tiptap-editor").then((mod) => mod.TiptapEditor),
  { ssr: false }
)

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

interface StudentDetailPanelProps {
  userId: string
  weekId: string
  onClose: () => void
}

function ReadOnlySection({
  title,
  content,
  privateNote,
}: {
  title: string
  content: unknown | null
  privateNote?: boolean
}) {
  if (!content) return null
  return (
    <div>
      <div className="flex items-center gap-2">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        {privateNote && (
          <span className="flex items-center gap-1 text-[10px] italic text-muted-foreground">
            <Lock className="h-3 w-3" />
            visible to directors only
          </span>
        )}
      </div>
      <div className="mt-2">
        <TiptapEditor content={content} onChange={() => {}} editable={false} />
      </div>
    </div>
  )
}

export function StudentDetailPanel({
  userId,
  weekId,
  onClose,
}: StudentDetailPanelProps) {
  const [data, setData] = useState<{
    entry: TrackerEntry
    profile: Profile
  } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getStudentFullEntry(userId, weekId)
      .then(setData)
      .finally(() => setLoading(false))
  }, [userId, weekId])

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/10 backdrop-blur-xs"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative z-10 flex h-full w-full max-w-2xl flex-col overflow-y-auto bg-background shadow-xl sm:border-l sm:border-border">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background px-6 py-4">
          {data ? (
            <PanelHeader profile={data.profile} entry={data.entry} />
          ) : (
            <div className="h-10" />
          )}
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-6">
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : !data ? (
            <p className="text-sm text-muted-foreground">
              No entry found for this week.
            </p>
          ) : (
            <PanelContent
              entry={data.entry}
              profileId={data.profile.id}
            />
          )}
        </div>
      </div>
    </div>
  )
}

function PanelHeader({
  profile,
  entry,
}: {
  profile: Profile
  entry: TrackerEntry
}) {
  const initials = profile.full_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  const colorClass =
    AVATAR_COLORS[hashName(profile.full_name) % AVATAR_COLORS.length]

  return (
    <div className="flex items-center gap-3">
      <Avatar className="h-10 w-10">
        {profile.avatar_url && (
          <AvatarImage src={profile.avatar_url} alt={profile.full_name} />
        )}
        <AvatarFallback className={`text-sm font-medium ${colorClass}`}>
          {initials}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="font-semibold">{profile.full_name}</p>
        {profile.accelerate_goal && (
          <p className="truncate text-sm text-muted-foreground">
            {profile.accelerate_goal}
          </p>
        )}
      </div>
      <div className="ml-auto shrink-0">
        {entry.submitted_at ? (
          <span className="rounded-full bg-flexoki-green-600/10 px-2.5 py-1 text-xs font-medium text-flexoki-green-600 dark:bg-flexoki-green-400/10 dark:text-flexoki-green-400">
            Submitted{" "}
            {new Intl.DateTimeFormat("en-US", {
              month: "short",
              day: "numeric",
            }).format(new Date(entry.submitted_at))}
          </span>
        ) : (
          <span className="rounded-full bg-flexoki-yellow-600/10 px-2.5 py-1 text-xs font-medium text-flexoki-yellow-600 dark:bg-flexoki-yellow-400/10 dark:text-flexoki-yellow-400">
            In Progress
          </span>
        )}
      </div>
    </div>
  )
}

function PanelContent({
  entry,
  profileId,
}: {
  entry: TrackerEntry
  profileId: string
}) {
  const goals = (entry.monthly_goals ?? []) as {
    text: string
    completed: boolean
  }[]
  const goalsWithText = goals.filter((g) => g.text.trim())

  const taskProgress = countTasks(entry.plans_next_week)

  return (
    <div className="space-y-6">
      {/* Attendance */}
      <div className="flex items-center gap-2 text-sm">
        <span
          className={`h-2 w-2 rounded-full ${
            entry.attended
              ? "bg-flexoki-green-600 dark:bg-flexoki-green-400"
              : "bg-muted-foreground/30"
          }`}
        />
        {entry.attended ? "Attended this week" : "Did not attend"}
      </div>

      {/* Monthly Goals */}
      {goalsWithText.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-muted-foreground">
            Monthly Goals
          </h3>
          <ul className="mt-2 space-y-1.5">
            {goalsWithText.map((goal, i) => (
              <li key={i} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={goal.completed}
                  disabled
                  className="h-4 w-4 accent-primary"
                />
                <span
                  className={
                    goal.completed
                      ? "text-muted-foreground line-through"
                      : ""
                  }
                >
                  {goal.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Separator />

      <ReadOnlySection
        title="Accomplishments This Week"
        content={entry.accomplishments_this_week}
      />

      <div>
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-medium text-muted-foreground">
            Plans for Next Week
          </h3>
          {taskProgress.total > 0 && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
              {taskProgress.checked}/{taskProgress.total} tasks
            </span>
          )}
        </div>
        {entry.plans_next_week != null && (
          <div className="mt-2">
            <TiptapEditor
              content={entry.plans_next_week}
              onChange={() => {}}
              editable={false}
            />
          </div>
        )}
      </div>

      {entry.squad_sync_rating && (
        <div>
          <h3 className="text-sm font-medium text-muted-foreground">
            Squad Sync — rated {entry.squad_sync_rating}/7
          </h3>
          {entry.meeting_takeaways_squad != null && (
            <div className="mt-2">
              <TiptapEditor
                content={entry.meeting_takeaways_squad}
                onChange={() => {}}
                editable={false}
              />
            </div>
          )}
        </div>
      )}

      <ReadOnlySection
        title="External Meeting Takeaways"
        content={entry.meeting_takeaways_external}
      />

      <Separator />

      {/* Private reflections — directors see everything */}
      <ReadOnlySection
        title="Self Reflection"
        content={entry.self_reflection}
        privateNote={entry.reflection_is_private}
      />

      <ReadOnlySection
        title="Mindset of the Week"
        content={entry.mindset_reflection}
        privateNote={entry.reflection_is_private}
      />

      {entry.submitted_at && (
        <>
          <Separator />
          <p className="text-xs text-muted-foreground">
            Submitted{" "}
            {new Intl.DateTimeFormat("en-US", {
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
            }).format(new Date(entry.submitted_at))}
          </p>
        </>
      )}

      <Separator />

      <Link
        href={`/dashboard/community/${profileId}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
      >
        View Full Profile
        <ExternalLink className="h-3.5 w-3.5" />
      </Link>
    </div>
  )
}
