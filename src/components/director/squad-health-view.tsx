"use client"

import { CheckCircle, Clock, XCircle, Users } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { SquadHealth } from "@/lib/actions/director"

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

function healthColor(score: number) {
  if (score >= 70)
    return "text-flexoki-green-600 dark:text-flexoki-green-400"
  if (score >= 40)
    return "text-flexoki-yellow-600 dark:text-flexoki-yellow-400"
  return "text-flexoki-red-600 dark:text-flexoki-red-400"
}

function statusIcon(status: "submitted" | "in_progress" | "not_started") {
  switch (status) {
    case "submitted":
      return (
        <CheckCircle className="h-3.5 w-3.5 text-flexoki-green-600 dark:text-flexoki-green-400" />
      )
    case "in_progress":
      return (
        <Clock className="h-3.5 w-3.5 text-flexoki-yellow-600 dark:text-flexoki-yellow-400" />
      )
    case "not_started":
      return (
        <XCircle className="h-3.5 w-3.5 text-flexoki-red-600 dark:text-flexoki-red-400" />
      )
  }
}

interface SquadHealthViewProps {
  squads: SquadHealth[]
}

export function SquadHealthView({ squads }: SquadHealthViewProps) {
  if (squads.length === 0) {
    return (
      <div className="rounded-xl border border-border p-8 text-center">
        <Users className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
        <p className="text-muted-foreground">
          No squads created yet. Go to Manage Squads to set them up.
        </p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {squads.map((squad) => {
        const submittedCount = squad.members.filter(
          (m) => m.status === "submitted"
        ).length

        return (
          <div
            key={squad.squad.id}
            className="rounded-xl border border-border bg-card p-5"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">{squad.squad.name}</h3>
              <span
                className={`text-2xl font-bold ${healthColor(squad.healthScore)}`}
              >
                {squad.healthScore}
              </span>
            </div>

            {/* Members */}
            <div className="mt-3 space-y-2">
              {squad.members.map((member) => {
                const initials = member.profile.full_name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()
                  .slice(0, 2)
                const color =
                  AVATAR_COLORS[
                    hashName(member.profile.full_name) % AVATAR_COLORS.length
                  ]

                return (
                  <div
                    key={member.profile.id}
                    className="flex items-center gap-2"
                  >
                    <Avatar className="h-6 w-6">
                      {member.profile.avatar_url && (
                        <AvatarImage
                          src={member.profile.avatar_url}
                          alt={member.profile.full_name}
                        />
                      )}
                      <AvatarFallback
                        className={`text-[8px] font-medium ${color}`}
                      >
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="flex-1 truncate text-sm">
                      {member.profile.full_name}
                    </span>
                    {statusIcon(member.status)}
                    <span className="w-6 text-center text-xs text-muted-foreground">
                      {member.squadRating ?? "—"}
                    </span>
                  </div>
                )
              })}
              {squad.members.length === 0 && (
                <p className="text-xs italic text-muted-foreground">
                  No members assigned
                </p>
              )}
            </div>

            {/* Footer */}
            <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
              <span>
                Avg rating:{" "}
                {squad.averageRating !== null
                  ? `${squad.averageRating}/7`
                  : "—"}
              </span>
              {squad.allSubmitted && squad.members.length > 0 ? (
                <span className="flex items-center gap-1 text-flexoki-green-600 dark:text-flexoki-green-400">
                  <CheckCircle className="h-3 w-3" />
                  All submitted
                </span>
              ) : (
                <span>
                  {submittedCount}/{squad.members.length} submitted
                </span>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
