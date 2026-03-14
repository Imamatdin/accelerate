import { ThemeToggle } from "@/components/theme-toggle"
import { NavbarUser } from "@/components/navbar-user"

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <span className="text-lg font-semibold tracking-tight">Pulse</span>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <NavbarUser />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </>
  )
}
