"use client"

import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function Home() {
  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center text-center">
      <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">Pulse</h1>
      <p className="mt-4 max-w-md text-lg text-muted-foreground">
        Track your growth. See your cohort. Stay accountable.
      </p>
      <div className="mt-8 flex gap-4">
        <Link
          href="/login"
          className={cn(buttonVariants({ size: "lg" }))}
        >
          I&apos;m a Student
        </Link>
        <Link
          href="/login"
          className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
        >
          I&apos;m a Director
        </Link>
      </div>
    </div>
  )
}
