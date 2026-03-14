"use client"

import { Loader2, Check, AlertCircle } from "lucide-react"
import type { SaveStatus } from "@/hooks/use-auto-save"

export function SaveIndicator({ status }: { status: SaveStatus }) {
  if (status === "idle") return null

  return (
    <div className="flex items-center gap-1.5 text-xs">
      {status === "saving" && (
        <>
          <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
          <span className="text-muted-foreground">Saving...</span>
        </>
      )}
      {status === "saved" && (
        <>
          <Check className="h-3 w-3 text-flexoki-green-600 dark:text-flexoki-green-400" />
          <span className="text-muted-foreground">Saved</span>
        </>
      )}
      {status === "error" && (
        <>
          <AlertCircle className="h-3 w-3 text-flexoki-red-600 dark:text-flexoki-red-400" />
          <span className="text-flexoki-red-600 dark:text-flexoki-red-400">
            Failed to save
          </span>
        </>
      )}
    </div>
  )
}
