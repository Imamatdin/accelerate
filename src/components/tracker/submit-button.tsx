"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Check, Loader2 } from "lucide-react"
import { submitEntry, unsubmitEntry, countUserSubmissions } from "@/lib/actions/tracker"
import { FirstSubmission } from "@/components/easter-eggs/first-submission"

interface SubmitButtonProps {
  entryId: string
  userId: string
  submittedAt: string | null
  weekNumber: number
  isDirty: boolean
  onFlush: () => void
  onUpdate: (submittedAt: string | null) => void
}

export function SubmitButton({
  entryId,
  userId,
  submittedAt,
  weekNumber,
  isDirty,
  onFlush,
  onUpdate,
}: SubmitButtonProps) {
  const [loading, setLoading] = useState(false)
  const [flushing, setFlushing] = useState(false)
  const [celebration, setCelebration] = useState<{
    justSubmitted: boolean
    total: number
  } | null>(null)

  const handleSubmit = async () => {
    if (!confirm(`Submit your tracker for Week ${weekNumber}?`)) return
    setLoading(true)
    try {
      const entry = await submitEntry(entryId)
      onUpdate(entry.submitted_at)

      // Check for first submission
      const total = await countUserSubmissions(userId)
      if (total === 1) {
        setCelebration({ justSubmitted: true, total: 1 })
      }
    } catch {
      // ignore
    }
    setLoading(false)
  }

  const handleUnsubmit = async () => {
    if (!confirm("Unsubmit? You can re-submit later.")) return
    setLoading(true)
    try {
      await unsubmitEntry(entryId)
      onUpdate(null)
    } catch {
      // ignore
    }
    setLoading(false)
  }

  const handleSaveChanges = () => {
    setFlushing(true)
    onFlush()
    setTimeout(() => setFlushing(false), 1500)
  }

  if (submittedAt) {
    const date = new Date(submittedAt)
    const fmt = new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    })

    return (
      <div className="flex items-center gap-2">
        {celebration && (
          <FirstSubmission
            justSubmitted={celebration.justSubmitted}
            totalSubmissions={celebration.total}
          />
        )}
        {isDirty && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleSaveChanges}
            disabled={flushing}
          >
            {flushing && (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            )}
            {flushing ? "Saving..." : "Save Changes"}
          </Button>
        )}
        <button
          type="button"
          onClick={handleUnsubmit}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-md bg-flexoki-green-600/10 px-3 py-1.5 text-xs font-medium text-flexoki-green-600 transition-colors hover:bg-flexoki-green-600/20 dark:bg-flexoki-green-400/10 dark:text-flexoki-green-400 dark:hover:bg-flexoki-green-400/20"
        >
          <Check className="h-3.5 w-3.5" />
          Submitted {fmt.format(date)}
        </button>
      </div>
    )
  }

  return (
    <>
      {celebration && (
        <FirstSubmission
          justSubmitted={celebration.justSubmitted}
          totalSubmissions={celebration.total}
        />
      )}
      <Button onClick={handleSubmit} disabled={loading} size="sm">
        {loading && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
        Submit
      </Button>
    </>
  )
}
