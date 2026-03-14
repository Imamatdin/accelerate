"use client"

import { Lock, Globe } from "lucide-react"
import { Switch } from "@/components/ui/switch"

interface PrivacyToggleProps {
  isPrivate: boolean
  onChange: (isPrivate: boolean) => void
}

export function PrivacyToggle({ isPrivate, onChange }: PrivacyToggleProps) {
  return (
    <div className="flex items-center gap-3 rounded-md bg-muted/50 px-3 py-2">
      <Switch
        checked={!isPrivate}
        onCheckedChange={(checked) => onChange(!checked)}
      />
      <div className="flex items-center gap-1.5 text-sm">
        {isPrivate ? (
          <>
            <Lock className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-muted-foreground">
              Private — only visible to you and directors
            </span>
          </>
        ) : (
          <>
            <Globe className="h-3.5 w-3.5 text-primary" />
            <span className="text-primary">
              Public — visible to your cohort
            </span>
          </>
        )}
      </div>
    </div>
  )
}
