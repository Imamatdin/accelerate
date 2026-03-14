function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-muted ${className ?? ""}`}
    />
  )
}

export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-8 w-32" />
          <div className="mt-2 flex gap-1.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-10 rounded-md" />
            ))}
          </div>
        </div>
        <Skeleton className="h-8 w-20" />
      </div>

      {/* Goal card */}
      <Skeleton className="h-24 w-full rounded-xl" />

      {/* Sections */}
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-border p-6">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="mt-1 h-3.5 w-64" />
          <div className="mt-4 space-y-2">
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-3/4" />
            <Skeleton className="h-3.5 w-5/6" />
          </div>
          <Skeleton className="mt-3 h-20 w-full rounded-md" />
        </div>
      ))}
    </div>
  )
}
