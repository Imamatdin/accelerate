import Link from "next/link"

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="text-7xl font-bold tracking-tight">404</h1>
      <h2 className="mt-4 text-xl font-semibold">
        You&apos;ve wandered off the map.
      </h2>
      <p className="mt-2 max-w-md text-muted-foreground">
        Even the Aral Sea couldn&apos;t disappear this completely.
      </p>
      <Link
        href="/dashboard"
        className="mt-8 inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Take me home
      </Link>
    </div>
  )
}
