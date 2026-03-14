import { createClient } from "@/lib/supabase/server"
import { NavbarUserClient } from "@/components/navbar-user-client"

export async function NavbarUser() {
  let user = null

  try {
    const supabase = await createClient()
    const { data } = await supabase.auth.getUser()
    user = data.user
  } catch {
    // Supabase not configured yet — show signed-out state
  }

  return (
    <NavbarUserClient
      user={
        user
          ? {
              email: user.email ?? "",
              avatarUrl: user.user_metadata?.avatar_url ?? null,
            }
          : null
      }
    />
  )
}
