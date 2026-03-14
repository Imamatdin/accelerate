"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Plus, X, Trash2, Pencil, Check, Users } from "lucide-react"
import { toast } from "sonner"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  createSquad,
  renameSquad,
  deleteSquad,
  addSquadMember,
  removeSquadMember,
} from "@/lib/actions/director"
import type { SquadWithMembers } from "@/lib/actions/director"
import type { Profile } from "@/lib/types/database"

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

interface SquadManagerProps {
  squads: SquadWithMembers[]
  unassigned: Profile[]
}

export function SquadManager({ squads, unassigned }: SquadManagerProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [newSquadName, setNewSquadName] = useState("")
  const [showCreate, setShowCreate] = useState(false)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState("")
  const [addingMemberId, setAddingMemberId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const handleCreateSquad = async () => {
    if (!newSquadName.trim()) return
    setLoading(true)
    try {
      await createSquad(newSquadName.trim())
      setNewSquadName("")
      setShowCreate(false)
      router.refresh()
      toast.success("Squad created")
    } finally {
      setLoading(false)
    }
  }

  const handleRename = async (squadId: string) => {
    if (!renameValue.trim()) return
    setLoading(true)
    try {
      await renameSquad(squadId, renameValue.trim())
      setRenamingId(null)
      router.refresh()
      toast.success("Squad renamed")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (squadId: string) => {
    setLoading(true)
    try {
      await deleteSquad(squadId)
      setConfirmDeleteId(null)
      router.refresh()
      toast.success("Squad deleted")
    } finally {
      setLoading(false)
    }
  }

  const handleAddMember = async (squadId: string, userId: string) => {
    setLoading(true)
    try {
      await addSquadMember(squadId, userId)
      setAddingMemberId(null)
      router.refresh()
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveMember = async (squadId: string, userId: string) => {
    setLoading(true)
    try {
      await removeSquadMember(squadId, userId)
      router.refresh()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Manage Squads</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create squads and assign students
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => setShowCreate(true)}
          disabled={showCreate}
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Create Squad
        </Button>
      </div>

      {/* Create squad inline */}
      {showCreate && (
        <div className="flex items-center gap-2 rounded-xl border border-border bg-card p-4">
          <input
            type="text"
            value={newSquadName}
            onChange={(e) => setNewSquadName(e.target.value)}
            placeholder="Squad name..."
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCreateSquad()
            }}
            className="h-9 flex-1 rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-primary"
          />
          <Button
            size="sm"
            onClick={handleCreateSquad}
            disabled={loading || !newSquadName.trim()}
          >
            Create
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setShowCreate(false)
              setNewSquadName("")
            }}
          >
            Cancel
          </Button>
        </div>
      )}

      {/* Squad grid */}
      {squads.length === 0 && !showCreate ? (
        <div className="rounded-xl border border-border p-8 text-center">
          <Users className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
          <p className="text-muted-foreground">
            No squads created yet. Click &quot;Create Squad&quot; to get started.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {squads.map((squad) => (
            <div
              key={squad.id}
              className="rounded-xl border border-border bg-card p-5"
            >
              {/* Squad header */}
              <div className="flex items-center justify-between">
                {renamingId === squad.id ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRename(squad.id)
                        if (e.key === "Escape") setRenamingId(null)
                      }}
                      className="h-7 w-32 rounded border border-border bg-background px-2 text-sm font-semibold outline-none focus:border-primary"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => handleRename(squad.id)}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="group flex items-center gap-1.5 text-sm font-semibold"
                    onClick={() => {
                      setRenamingId(squad.id)
                      setRenameValue(squad.name)
                    }}
                  >
                    {squad.name}
                    <Pencil className="h-3 w-3 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </button>
                )}
                <div className="flex items-center gap-1">
                  <span className="text-xs text-muted-foreground">
                    {squad.members.length}/4
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-muted-foreground hover:text-flexoki-red-600"
                    onClick={() => setConfirmDeleteId(squad.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {/* Members */}
              <div className="mt-3 space-y-2">
                {squad.members.map((member) => {
                  const initials = member.full_name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2)
                  const color =
                    AVATAR_COLORS[
                      hashName(member.full_name) % AVATAR_COLORS.length
                    ]

                  return (
                    <div
                      key={member.id}
                      className="flex items-center gap-2"
                    >
                      <Avatar className="h-7 w-7">
                        {member.avatar_url && (
                          <AvatarImage
                            src={member.avatar_url}
                            alt={member.full_name}
                          />
                        )}
                        <AvatarFallback
                          className={`text-[9px] font-medium ${color}`}
                        >
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <span className="flex-1 truncate text-sm">
                        {member.full_name}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleRemoveMember(squad.id, member.id)
                        }
                        className="rounded p-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )
                })}
              </div>

              {/* Add member */}
              {squad.members.length < 4 && (
                <div className="mt-3">
                  {addingMemberId === squad.id ? (
                    <div className="space-y-1.5">
                      {unassigned.length === 0 ? (
                        <p className="text-xs text-muted-foreground">
                          All students are in squads
                        </p>
                      ) : (
                        <select
                          onChange={(e) => {
                            if (e.target.value)
                              handleAddMember(squad.id, e.target.value)
                          }}
                          defaultValue=""
                          className="h-8 w-full rounded-md border border-border bg-background px-2 text-xs outline-none"
                        >
                          <option value="" disabled>
                            Select student...
                          </option>
                          {unassigned.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.full_name}
                            </option>
                          ))}
                        </select>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs"
                        onClick={() => setAddingMemberId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full text-xs text-muted-foreground"
                      onClick={() => setAddingMemberId(squad.id)}
                    >
                      <Plus className="mr-1 h-3.5 w-3.5" />
                      Add Member
                    </Button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Unassigned students */}
      {unassigned.length > 0 && (
        <div>
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
            Unassigned Students ({unassigned.length})
          </h2>
          <div className="rounded-xl border border-border bg-card">
            <div className="divide-y divide-border">
              {unassigned.map((student) => {
                const initials = student.full_name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()
                  .slice(0, 2)
                const color =
                  AVATAR_COLORS[
                    hashName(student.full_name) % AVATAR_COLORS.length
                  ]

                return (
                  <div
                    key={student.id}
                    className="flex items-center gap-3 px-4 py-3"
                  >
                    <Avatar className="h-7 w-7">
                      {student.avatar_url && (
                        <AvatarImage
                          src={student.avatar_url}
                          alt={student.full_name}
                        />
                      )}
                      <AvatarFallback
                        className={`text-[9px] font-medium ${color}`}
                      >
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="flex-1 text-sm">{student.full_name}</span>
                    {squads.length > 0 && (
                      <select
                        onChange={(e) => {
                          if (e.target.value)
                            handleAddMember(e.target.value, student.id)
                        }}
                        defaultValue=""
                        className="h-7 rounded-md border border-border bg-background px-2 text-xs outline-none"
                      >
                        <option value="" disabled>
                          Assign to...
                        </option>
                        {squads
                          .filter((s) => s.members.length < 4)
                          .map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                      </select>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm dialog */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/10 backdrop-blur-xs"
            onClick={() => setConfirmDeleteId(null)}
          />
          <div className="relative z-10 w-full max-w-sm rounded-xl border border-border bg-background p-6 shadow-lg">
            <Trash2 className="mb-3 h-8 w-8 text-flexoki-red-600 dark:text-flexoki-red-400" />
            <h3 className="text-lg font-semibold">Delete Squad</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Delete{" "}
              <strong>
                {squads.find((s) => s.id === confirmDeleteId)?.name}
              </strong>
              ? Members will become unassigned.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmDeleteId(null)}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleDelete(confirmDeleteId)}
                disabled={loading}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
