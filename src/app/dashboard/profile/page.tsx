import type { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = { title: "My Profile \u2014 Pulse" }
import { getProfile } from "@/lib/auth/get-profile"
import { getProfileWithStats } from "@/lib/actions/profile-page"
import { ProfilePage } from "@/components/profile/profile-page"

export default async function MyProfilePage() {
  const profile = await getProfile()
  if (!profile) redirect("/login")

  const data = await getProfileWithStats(profile.id)
  if (!data) redirect("/login")

  return <ProfilePage data={data} editable />
}
