"use client"

import dynamic from "next/dynamic"
import Link from "next/link"
import { X, Lock, ExternalLink } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import type { TrackerEntry, Profile } from "@/lib/types/database"

const TiptapEditor = dynamic(
  () =>
    import("@/components/editor/tiptap-editor").then((mod) => mod.TiptapEditor),
  { ssr: false }
)

interface EntryDetailProps {
  entry: TrackerEntry & { profile: Profile }
  onClose: () => void
}

function ReadOnlySection({
  title,
  content,
}: {
  title: string
  content: unknown | null
}) {
  if (!content) return null
  return (
    <div>
      <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
      <div className="mt-2">
        <TiptapEditor content={content} onChange={() => {}} editable={false} />
      </div>
    </div>
  )
}

function PrivateSection({ title }: { title: string }) {
  return (
    <div>
      <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
      <p className="mt-2 flex items-center gap-1.5 text-sm italic text-muted-foreground">
        <Lock className="h-3.5 w-3.5" />
        This reflection is private
      </p>
    </div>
  )
}

export function EntryDetail({ entry, onClose }: EntryDetailProps) {
  const { profile } = entry
  const initials = profile.full_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  const goals = (entry.monthly_goals ?? []) as {
    text: string
    completed: boolean
  }[]
  const goalsWithText = goals.filter((g) => g.text.trim())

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
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              {profile.avatar_url && (
                <AvatarImage
                  src={profile.avatar_url}
                  alt={profile.full_name}
                />
              )}
              <AvatarFallback className="text-sm">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <Link
                href={`/dashboard/community/${profile.id}`}
                className="font-semibold hover:underline"
              >
                {profile.full_name}
              </Link>
              {profile.accelerate_goal && (
                <p className="text-sm text-muted-foreground">
                  {profile.accelerate_goal}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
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
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6 p-6">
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

          <ReadOnlySection
            title="Plans for Next Week"
            content={entry.plans_next_week}
          />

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

          {/* Reflections — respect privacy */}
          {entry.reflection_is_private ? (
            <>
              <PrivateSection title="Self Reflection" />
              <PrivateSection title="Mindset of the Week" />
            </>
          ) : (
            <>
              <ReadOnlySection
                title="Self Reflection"
                content={entry.self_reflection}
              />
              <ReadOnlySection
                title="Mindset of the Week"
                content={entry.mindset_reflection}
              />
            </>
          )}

          <Separator />

          <Link
            href={`/dashboard/community/${profile.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            View Full Profile
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  )
}
