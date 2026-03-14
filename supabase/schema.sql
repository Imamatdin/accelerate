-- Pulse Database Schema
-- Run this entire file in the Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- Profiles
-- ============================================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'director')),
  accelerate_goal TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles readable by all" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- ============================================================
-- Squads
-- ============================================================
CREATE TABLE squads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE squads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Squads readable by all" ON squads
  FOR SELECT USING (true);

CREATE POLICY "Directors can manage squads" ON squads
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'director')
  );

-- ============================================================
-- Squad Members
-- ============================================================
CREATE TABLE squad_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  squad_id UUID REFERENCES squads(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(squad_id, user_id)
);

ALTER TABLE squad_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Squad members readable by all" ON squad_members
  FOR SELECT USING (true);

CREATE POLICY "Directors can manage squad members" ON squad_members
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'director')
  );

-- ============================================================
-- Weekly Cycles
-- ============================================================
CREATE TABLE weekly_cycles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  week_number INT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  deadline TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT FALSE,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE weekly_cycles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Weekly cycles readable by all" ON weekly_cycles
  FOR SELECT USING (true);

CREATE POLICY "Directors can manage weekly cycles" ON weekly_cycles
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'director')
  );

-- ============================================================
-- Tracker Entries
-- ============================================================
CREATE TABLE tracker_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  week_id UUID REFERENCES weekly_cycles(id) ON DELETE CASCADE,

  -- Growth (PUBLIC to all authenticated users)
  monthly_goals JSONB DEFAULT '[]',
  accomplishments_this_week JSONB,
  plans_next_week JSONB,

  -- Meetings (PUBLIC)
  squad_sync_rating INT CHECK (squad_sync_rating BETWEEN 1 AND 7),
  meeting_takeaways_squad JSONB,
  meeting_takeaways_external JSONB,

  -- Reflections (PRIVATE by default, toggleable)
  self_reflection JSONB,
  mindset_reflection JSONB,
  reflection_is_private BOOLEAN DEFAULT TRUE,

  -- Meta
  attended BOOLEAN DEFAULT FALSE,
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(user_id, week_id)
);

ALTER TABLE tracker_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own entries" ON tracker_entries
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Directors can read all entries" ON tracker_entries
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'director')
  );

CREATE POLICY "Students can read peer entries" ON tracker_entries
  FOR SELECT USING (
    auth.uid() != user_id AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'student')
  );

CREATE POLICY "Users can insert own entries" ON tracker_entries
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own entries" ON tracker_entries
  FOR UPDATE USING (auth.uid() = user_id);

-- ============================================================
-- Public view for tracker entries (strips private fields for peer viewing)
-- ============================================================
CREATE OR REPLACE VIEW public_tracker_entries AS
  SELECT
    id, user_id, week_id,
    monthly_goals, accomplishments_this_week, plans_next_week,
    squad_sync_rating, meeting_takeaways_squad, meeting_takeaways_external,
    attended, submitted_at, created_at, updated_at,
    reflection_is_private,
    CASE WHEN reflection_is_private = FALSE THEN self_reflection ELSE NULL END AS self_reflection,
    CASE WHEN reflection_is_private = FALSE THEN mindset_reflection ELSE NULL END AS mindset_reflection
  FROM tracker_entries;

-- ============================================================
-- Tasks (Kanban)
-- ============================================================
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  week_id UUID REFERENCES weekly_cycles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done')),
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tasks readable by all" ON tasks
  FOR SELECT USING (true);

CREATE POLICY "Users can insert own tasks" ON tasks
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tasks" ON tasks
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own tasks" ON tasks
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================================
-- Materials
-- ============================================================
CREATE TABLE materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  url TEXT,
  file_path TEXT,
  week_id UUID REFERENCES weekly_cycles(id),
  uploaded_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  material_type TEXT DEFAULT 'resource' CHECK (material_type IN ('resource', 'assignment', 'link')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE materials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Materials readable by all" ON materials
  FOR SELECT USING (true);

CREATE POLICY "Directors can insert materials" ON materials
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'director')
  );

CREATE POLICY "Directors can update materials" ON materials
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'director')
  );

CREATE POLICY "Directors can delete materials" ON materials
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'director')
  );

-- ============================================================
-- Updated_at trigger
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tracker_entries_updated_at BEFORE UPDATE ON tracker_entries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- Seed: initial weekly cycle
-- ============================================================
INSERT INTO weekly_cycles (week_number, start_date, end_date, is_active)
VALUES (
  1,
  CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::INT,
  CURRENT_DATE - EXTRACT(DOW FROM CURRENT_DATE)::INT + 6,
  TRUE
);
