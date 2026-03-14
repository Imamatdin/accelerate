import { redirect } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { getProfile } from "@/lib/auth/get-profile"
import { getPublicProfileWithStats } from "@/lib/actions/profile-page"
import { ProfilePage } from "@/components/profile/profile-page"

export default async function StudentProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>
}) {
  const currentUser = await getProfile()
  if (!currentUser) redirect("/login")

  const { userId } = await params

  // If viewing own profile, redirect to /dashboard/profile
  if (userId === currentUser.id) {
    redirect("/dashboard/profile")
  }

  const data = await getPublicProfileWithStats(userId)
  if (!data) {
    return (
      <div>
        <Link
          href="/dashboard/community"
          className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Community
        </Link>
        <p className="text-muted-foreground">Student not found.</p>
      </div>
    )
  }

  return (
    <div>
      <Link
        href="/dashboard/community"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Community
      </Link>
      <ProfilePage data={data} editable={false} />
    </div>
  )
}
