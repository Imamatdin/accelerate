"use server"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

const DIRECTOR_EMAILS = (process.env.DIRECTOR_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean)

export async function createProfile(formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const fullName = formData.get("full_name") as string
  const accelerateGoal = (formData.get("accelerate_goal") as string) || null

  if (!fullName?.trim()) {
    return { error: "Full name is required" }
  }

  const email = user.email?.toLowerCase() ?? ""
  const role = DIRECTOR_EMAILS.includes(email) ? "director" : "student"

  const { error } = await supabase.from("profiles").insert({
    id: user.id,
    email,
    full_name: fullName.trim(),
    avatar_url: user.user_metadata?.avatar_url ?? null,
    role,
    accelerate_goal: accelerateGoal?.trim() || null,
  })

  if (error) {
    return { error: error.message }
  }

  redirect("/dashboard")
}
