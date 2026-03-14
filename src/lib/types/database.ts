export type Profile = {
  id: string
  email: string
  full_name: string
  avatar_url: string | null
  role: "student" | "director"
  accelerate_goal: string | null
  created_at: string
  updated_at: string
}

export type Squad = {
  id: string
  name: string
  created_at: string
}

export type SquadMember = {
  id: string
  squad_id: string
  user_id: string
  joined_at: string
}

export type WeeklyCycle = {
  id: string
  week_number: number
  start_date: string
  end_date: string
  deadline: string | null
  is_active: boolean
  created_by: string | null
  created_at: string
}

export type TrackerEntry = {
  id: string
  user_id: string
  week_id: string
  monthly_goals: unknown[]
  accomplishments_this_week: unknown | null
  plans_next_week: unknown | null
  squad_sync_rating: number | null
  meeting_takeaways_squad: unknown | null
  meeting_takeaways_external: unknown | null
  self_reflection: unknown | null
  mindset_reflection: unknown | null
  reflection_is_private: boolean
  attended: boolean
  submitted_at: string | null
  created_at: string
  updated_at: string
}

export type Task = {
  id: string
  user_id: string
  week_id: string
  title: string
  description: string | null
  status: "todo" | "in_progress" | "done"
  sort_order: number
  created_at: string
  updated_at: string
}

export type Material = {
  id: string
  title: string
  description: string | null
  url: string | null
  file_path: string | null
  week_id: string | null
  uploaded_by: string | null
  material_type: "resource" | "assignment" | "link"
  created_at: string
}
