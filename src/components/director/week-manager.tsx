"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Plus, Check, Pencil, CalendarDays } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  createWeek,
  updateWeek,
  setActiveWeek,
} from "@/lib/actions/director"
import type { WeeklyCycle } from "@/lib/types/database"

interface WeekManagerProps {
  weeks: (WeeklyCycle & { submissionCount: number })[]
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

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + "T00:00:00")
  d.setDate(d.getDate() + days)
  return d.toISOString().split("T")[0]
}

export function WeekManager({ weeks }: WeekManagerProps) {
  const router = useRouter()
  const [showCreate, setShowCreate] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [confirmActiveId, setConfirmActiveId] = useState<string | null>(null)

  const lastWeek = weeks.length > 0 ? weeks[weeks.length - 1] : null
  const suggestedNumber = lastWeek ? lastWeek.week_number + 1 : 1
  const suggestedStart = lastWeek ? addDays(lastWeek.end_date, 1) : ""
  const suggestedEnd = suggestedStart ? addDays(suggestedStart, 6) : ""

  const [form, setForm] = useState({
    weekNumber: suggestedNumber,
    startDate: suggestedStart,
    endDate: suggestedEnd,
    deadline: "",
    isActive: false,
  })

  const [editForm, setEditForm] = useState({
    startDate: "",
    endDate: "",
    deadline: "",
  })

  const resetForm = () => {
    const last = weeks.length > 0 ? weeks[weeks.length - 1] : null
    const num = last ? last.week_number + 1 : 1
    const start = last ? addDays(last.end_date, 1) : ""
    const end = start ? addDays(start, 6) : ""
    setForm({
      weekNumber: num,
      startDate: start,
      endDate: end,
      deadline: "",
      isActive: false,
    })
  }

  const handleCreate = async () => {
    if (!form.startDate || !form.endDate) return
    setLoading(true)
    try {
      await createWeek({
        weekNumber: form.weekNumber,
        startDate: form.startDate,
        endDate: form.endDate,
        deadline: form.deadline || undefined,
        isActive: form.isActive,
      })
      setShowCreate(false)
      resetForm()
      router.refresh()
      toast.success("Week created")
    } finally {
      setLoading(false)
    }
  }

  const handleQuickCreate = async () => {
    if (!suggestedStart || !suggestedEnd) return
    setLoading(true)
    try {
      await createWeek({
        weekNumber: suggestedNumber,
        startDate: suggestedStart,
        endDate: suggestedEnd,
        isActive: false,
      })
      router.refresh()
      toast.success(`Week ${suggestedNumber} created`)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = async (weekId: string) => {
    setLoading(true)
    try {
      await updateWeek(weekId, {
        startDate: editForm.startDate,
        endDate: editForm.endDate,
        deadline: editForm.deadline || null,
      })
      setEditingId(null)
      router.refresh()
      toast.success("Week updated")
    } finally {
      setLoading(false)
    }
  }

  const handleSetActive = async (weekId: string) => {
    setLoading(true)
    try {
      await setActiveWeek(weekId)
      setConfirmActiveId(null)
      router.refresh()
      toast.success("Active week updated")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Manage Weeks</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create and manage weekly cycles
          </p>
        </div>
        <div className="flex gap-2">
          {lastWeek && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleQuickCreate}
              disabled={loading}
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Create Week {suggestedNumber}
            </Button>
          )}
          <Button
            size="sm"
            onClick={() => {
              resetForm()
              setShowCreate(true)
            }}
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Add Week
          </Button>
        </div>
      </div>

      {/* Create form */}
      {showCreate && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold">New Week</h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-1">
              <span className="text-xs text-muted-foreground">
                Week Number
              </span>
              <input
                type="number"
                value={form.weekNumber}
                onChange={(e) =>
                  setForm({ ...form, weekNumber: parseInt(e.target.value) || 1 })
                }
                className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-primary"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs text-muted-foreground">Start Date</span>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => {
                  const start = e.target.value
                  setForm({
                    ...form,
                    startDate: start,
                    endDate: start ? addDays(start, 6) : "",
                  })
                }}
                className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-primary"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs text-muted-foreground">End Date</span>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) =>
                  setForm({ ...form, endDate: e.target.value })
                }
                className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-primary"
              />
            </label>
            <label className="space-y-1">
              <span className="text-xs text-muted-foreground">
                Deadline (optional)
              </span>
              <input
                type="datetime-local"
                value={form.deadline}
                onChange={(e) =>
                  setForm({ ...form, deadline: e.target.value })
                }
                className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-primary"
              />
            </label>
          </div>
          <div className="mt-3 flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.checked })
                }
                className="accent-primary"
              />
              Make Active
            </label>
            <div className="ml-auto flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowCreate(false)}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleCreate}
                disabled={loading || !form.startDate || !form.endDate}
              >
                Create
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Week list */}
      <div className="rounded-xl border border-border">
        {weeks.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted-foreground">
            No weeks created yet. Click &quot;Add Week&quot; to get started.
          </p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="px-4 py-3 font-medium">Week</th>
                <th className="px-4 py-3 font-medium">Date Range</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">
                  Deadline
                </th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">
                  Submissions
                </th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {weeks.map((week) => (
                <tr
                  key={week.id}
                  className="border-b border-border last:border-b-0 transition-colors hover:bg-muted/30"
                >
                  <td className="px-4 py-3 text-sm font-medium">
                    Week {week.week_number}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {editingId === week.id ? (
                      <div className="flex gap-2">
                        <input
                          type="date"
                          value={editForm.startDate}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              startDate: e.target.value,
                            })
                          }
                          className="h-8 rounded border border-border bg-background px-2 text-xs"
                        />
                        <input
                          type="date"
                          value={editForm.endDate}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              endDate: e.target.value,
                            })
                          }
                          className="h-8 rounded border border-border bg-background px-2 text-xs"
                        />
                      </div>
                    ) : (
                      formatRange(week.start_date, week.end_date)
                    )}
                  </td>
                  <td className="hidden px-4 py-3 text-sm text-muted-foreground sm:table-cell">
                    {editingId === week.id ? (
                      <input
                        type="datetime-local"
                        value={editForm.deadline}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            deadline: e.target.value,
                          })
                        }
                        className="h-8 rounded border border-border bg-background px-2 text-xs"
                      />
                    ) : week.deadline ? (
                      new Intl.DateTimeFormat("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      }).format(new Date(week.deadline))
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {week.is_active ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-flexoki-green-600/10 px-2 py-0.5 text-[10px] font-medium text-flexoki-green-600 dark:bg-flexoki-green-400/10 dark:text-flexoki-green-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-flexoki-green-600 dark:bg-flexoki-green-400" />
                        Active
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        Inactive
                      </span>
                    )}
                  </td>
                  <td className="hidden px-4 py-3 text-sm text-muted-foreground sm:table-cell">
                    {week.submissionCount}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {editingId === week.id ? (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingId(null)}
                          >
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleEdit(week.id)}
                            disabled={loading}
                          >
                            Save
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => {
                              setEditingId(week.id)
                              setEditForm({
                                startDate: week.start_date,
                                endDate: week.end_date,
                                deadline: week.deadline ?? "",
                              })
                            }}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          {!week.is_active && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-xs"
                              onClick={() => setConfirmActiveId(week.id)}
                            >
                              Set Active
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Confirm set active dialog */}
      {confirmActiveId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/10 backdrop-blur-xs"
            onClick={() => setConfirmActiveId(null)}
          />
          <div className="relative z-10 w-full max-w-sm rounded-xl border border-border bg-background p-6 shadow-lg">
            <CalendarDays className="mb-3 h-8 w-8 text-primary" />
            <h3 className="text-lg font-semibold">Set Active Week</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Set Week{" "}
              {weeks.find((w) => w.id === confirmActiveId)?.week_number} as the
              active week? Students will see this as their current week.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmActiveId(null)}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => handleSetActive(confirmActiveId)}
                disabled={loading}
              >
                <Check className="mr-1.5 h-4 w-4" />
                Confirm
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
