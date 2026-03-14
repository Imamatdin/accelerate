"use client"

import { useState, useRef, useEffect } from "react"
import { Pencil } from "lucide-react"
import { toast } from "sonner"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { updateProfile } from "@/lib/actions/tracker"
import type { Profile } from "@/lib/types/database"

interface ProfileHeaderProps {
  profile: Profile
  editable: boolean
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

export function ProfileHeader({ profile, editable }: ProfileHeaderProps) {
  const [editingGoal, setEditingGoal] = useState(false)
  const [goal, setGoal] = useState(profile.accelerate_goal ?? "")
  const [editingName, setEditingName] = useState(false)
  const [name, setName] = useState(profile.full_name)
  const goalRef = useRef<HTMLTextAreaElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)

  const initials = profile.full_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  const colorClass =
    AVATAR_COLORS[hashName(profile.full_name) % AVATAR_COLORS.length]

  useEffect(() => {
    if (editingGoal && goalRef.current) goalRef.current.focus()
  }, [editingGoal])

  useEffect(() => {
    if (editingName && nameRef.current) nameRef.current.focus()
  }, [editingName])

  const saveGoal = () => {
    setEditingGoal(false)
    if (goal !== (profile.accelerate_goal ?? "")) {
      updateProfile(profile.id, { accelerate_goal: goal || null })
      toast.success("Profile updated")
    }
  }

  const saveName = () => {
    setEditingName(false)
    if (name.trim() && name !== profile.full_name) {
      updateProfile(profile.id, { full_name: name.trim() })
      toast.success("Profile updated")
    } else {
      setName(profile.full_name)
    }
  }

  return (
    <div>
      <div className="flex items-start gap-4">
        <Avatar className="h-20 w-20">
          {profile.avatar_url && (
            <AvatarImage src={profile.avatar_url} alt={profile.full_name} />
          )}
          <AvatarFallback className={`text-xl font-medium ${colorClass}`}>
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {editable && editingName ? (
              <input
                ref={nameRef}
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={saveName}
                onKeyDown={(e) => {
                  if (e.key === "Enter") saveName()
                }}
                className="text-2xl font-bold bg-transparent outline-none border-b border-primary"
              />
            ) : (
              <h1 className="text-2xl font-bold tracking-tight">
                {profile.full_name}
              </h1>
            )}
            {editable && !editingName && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => setEditingName(true)}
              >
                <Pencil className="h-3 w-3" />
              </Button>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{profile.email}</p>
          <Badge
            variant="secondary"
            className={`mt-1 ${
              profile.role === "director"
                ? "bg-flexoki-purple-600/10 text-flexoki-purple-600 dark:bg-flexoki-purple-400/10 dark:text-flexoki-purple-400"
                : "bg-flexoki-cyan-600/10 text-flexoki-cyan-600 dark:bg-flexoki-cyan-400/10 dark:text-flexoki-cyan-400"
            }`}
          >
            {profile.role === "director" ? "Director" : "Student"}
          </Badge>
        </div>
      </div>

      {/* Accelerate Goal */}
      <div className="mt-4 rounded-xl border border-border bg-primary/5 p-4">
        <p className="text-xs font-medium uppercase text-muted-foreground">
          Accelerate Goal
        </p>
        {editable && editingGoal ? (
          <textarea
            ref={goalRef}
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            onBlur={saveGoal}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                saveGoal()
              }
            }}
            rows={2}
            className="mt-1 w-full resize-none bg-transparent text-base outline-none"
            placeholder="Set your accelerate goal..."
          />
        ) : (
          <button
            type="button"
            onClick={() => editable && setEditingGoal(true)}
            className={`group mt-1 flex w-full items-start gap-2 text-left ${editable ? "cursor-pointer" : ""}`}
          >
            <span
              className={`text-base ${goal ? "" : "text-muted-foreground"}`}
            >
              {goal || (editable ? "Set your accelerate goal..." : "No goal set")}
            </span>
            {editable && (
              <Pencil className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            )}
          </button>
        )}
      </div>
    </div>
  )
}
