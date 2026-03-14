import { redirect } from "next/navigation"
import { getProfile } from "@/lib/auth/get-profile"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "@/components/sidebar"
import { SidebarMobile } from "@/components/sidebar-mobile"
import { ThemeToggle } from "@/components/theme-toggle"
import { DashboardExtras } from "@/components/dashboard-extras"
import type { WeeklyCycle } from "@/lib/types/database"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const profile = await getProfile()

  if (!profile) {
    redirect("/onboarding")
  }

  const supabase = await createClient()
  const { data: activeWeek } = await supabase
    .from("weekly_cycles")
    .select("*")
    .eq("is_active", true)
    .single()

  const typedWeek = (activeWeek as WeeklyCycle) ?? null

  return (
    <div className="min-h-screen">
      <Sidebar profile={profile} activeWeek={typedWeek} />

      {/* Mobile header */}
      <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur-sm md:hidden">
        <span className="text-lg font-semibold tracking-tight">Pulse</span>
        <SidebarMobile profile={profile} activeWeek={typedWeek} />
      </header>

      {/* Desktop: theme toggle in top-right */}
      <div className="fixed right-4 top-3 z-50 hidden md:block">
        <ThemeToggle />
      </div>

      {/* Main content */}
      <main className="md:pl-60">
        <div className="mx-auto max-w-5xl p-4 md:p-6">{children}</div>
      </main>

      {/* Client-side extras: command palette, konami code, console */}
      <DashboardExtras
        isDirector={profile.role === "director"}
        activeWeekId={typedWeek?.id ?? null}
      />
    </div>
  )
}
