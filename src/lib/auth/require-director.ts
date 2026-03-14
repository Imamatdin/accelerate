import { redirect } from "next/navigation"
import { getProfile } from "./get-profile"

export async function requireDirector() {
  const profile = await getProfile()

  if (!profile || profile.role !== "director") {
    redirect("/dashboard")
  }

  return profile
}
