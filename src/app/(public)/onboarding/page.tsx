"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { createProfile } from "@/lib/actions/profile"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Loader2 } from "lucide-react"

export default function OnboardingPage() {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setEmail(user.email ?? "")
        setAvatarUrl(user.user_metadata?.avatar_url ?? null)
      }
    })
  }, [])

  const initials = email ? email.charAt(0).toUpperCase() : "?"

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    const result = await createProfile(formData)
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
    // On success, createProfile redirects to /dashboard
  }

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
      <Card className="w-full max-w-sm shadow-md">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center">
            <Avatar className="h-16 w-16">
              {avatarUrl && <AvatarImage src={avatarUrl} alt={email} />}
              <AvatarFallback className="text-lg">{initials}</AvatarFallback>
            </Avatar>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Set up your profile
          </h1>
          <p className="text-sm text-muted-foreground">
            Tell us a bit about yourself
          </p>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="full_name"
                className="text-sm font-medium leading-none"
              >
                Full name
              </label>
              <input
                id="full_name"
                name="full_name"
                type="text"
                required
                placeholder="Your full name"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="accelerate_goal"
                className="text-sm font-medium leading-none"
              >
                Accelerate Goal
              </label>
              <textarea
                id="accelerate_goal"
                name="accelerate_goal"
                rows={3}
                placeholder="What's your big goal? (e.g., 'Internship @ xAI by June 30th, 2026')"
                className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>

            {error && (
              <p className="text-sm text-flexoki-red-600 dark:text-flexoki-red-400">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Get Started
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
