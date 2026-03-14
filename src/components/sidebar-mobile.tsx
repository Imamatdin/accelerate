"use client"

import { useState } from "react"
import {
  PenSquare,
  Users,
  User,
  LayoutGrid,
  Calendar,
  UsersRound,
  LogOut,
  Menu,
} from "lucide-react"
import { signOut } from "@/lib/actions/auth"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { NavLink } from "@/components/nav-link"
import { ThemeToggle } from "@/components/theme-toggle"
import type { Profile } from "@/lib/types/database"
import type { WeeklyCycle } from "@/lib/types/database"

interface SidebarMobileProps {
  profile: Profile
  activeWeek: WeeklyCycle | null
}

const studentLinks = [
  { href: "/dashboard", label: "My Week", icon: PenSquare },
  { href: "/dashboard/community", label: "Community", icon: Users },
  { href: "/dashboard/profile", label: "My Profile", icon: User },
]

const directorLinks = [
  { href: "/dashboard/cohort", label: "Cohort Overview", icon: LayoutGrid },
  { href: "/dashboard/weeks", label: "Manage Weeks", icon: Calendar },
  { href: "/dashboard/squads", label: "Manage Squads", icon: UsersRound },
]

function formatDateRange(start: string, end: string) {
  const s = new Date(start + "T00:00:00")
  const e = new Date(end + "T00:00:00")
  const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" })
  return `${fmt.format(s)} – ${fmt.format(e)}`
}

export function SidebarMobile({ profile, activeWeek }: SidebarMobileProps) {
  const [open, setOpen] = useState(false)
  const isDirector = profile.role === "director"
  const initials = profile.full_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className="flex items-center gap-1 md:hidden">
      <ThemeToggle />
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Open menu</span>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <div className="flex h-full flex-col">
            <div className="flex flex-col gap-1 p-4">
              <span className="text-lg font-semibold tracking-tight">
                Pulse
              </span>
              {activeWeek && (
                <div className="mt-1">
                  <p className="text-sm font-medium">
                    Week {activeWeek.week_number}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDateRange(
                      activeWeek.start_date,
                      activeWeek.end_date
                    )}
                  </p>
                </div>
              )}
            </div>

            <Separator />

            <nav className="flex-1 space-y-1 p-3">
              {studentLinks.map((link) => (
                <NavLink
                  key={link.href}
                  {...link}
                  onClick={() => setOpen(false)}
                />
              ))}

              {isDirector && (
                <>
                  <Separator className="my-3" />
                  {directorLinks.map((link) => (
                    <NavLink
                      key={link.href}
                      {...link}
                      onClick={() => setOpen(false)}
                    />
                  ))}
                </>
              )}
            </nav>

            <div className="border-t border-border p-3">
              <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  {profile.avatar_url && (
                    <AvatarImage
                      src={profile.avatar_url}
                      alt={profile.full_name}
                    />
                  )}
                  <AvatarFallback className="text-xs">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 overflow-hidden">
                  <p className="truncate text-sm font-medium">
                    {profile.full_name}
                  </p>
                  <Badge
                    variant="secondary"
                    className={
                      isDirector
                        ? "bg-flexoki-purple-600/10 text-flexoki-purple-600 dark:bg-flexoki-purple-400/10 dark:text-flexoki-purple-400"
                        : "bg-flexoki-cyan-600/10 text-flexoki-cyan-600 dark:bg-flexoki-cyan-400/10 dark:text-flexoki-cyan-400"
                    }
                  >
                    {isDirector ? "Director" : "Student"}
                  </Badge>
                </div>
                <form action={signOut}>
                  <Button
                    variant="ghost"
                    size="icon"
                    type="submit"
                    className="h-8 w-8"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
