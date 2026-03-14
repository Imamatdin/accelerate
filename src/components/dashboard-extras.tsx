"use client"

import { KonamiCode } from "@/components/easter-eggs/konami"
import { ConsoleMessage } from "@/components/easter-eggs/console-message"
import { CommandPalette } from "@/components/command-palette"

interface DashboardExtrasProps {
  isDirector: boolean
  activeWeekId: string | null
}

export function DashboardExtras({
  isDirector,
  activeWeekId,
}: DashboardExtrasProps) {
  return (
    <>
      <KonamiCode />
      <ConsoleMessage />
      <CommandPalette
        isDirector={isDirector}
        currentWeekId={activeWeekId}
      />
    </>
  )
}
