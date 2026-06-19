-- ══════════════════════════════════════════════════
--  AIR HOCKEY — Supabase Database Setup (v4 - FINAL)
--  Paste this ENTIRE file into:
--  Supabase Dashboard → SQL Editor → New query → Run
-- ══════════════════════════════════════════════════

-- ── 1. Profiles table ──
CREATE TABLE IF NOT EXISTS public.profiles (
  id                 UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username           TEXT UNIQUE NOT NULL,
  total_wins         INTEGER NOT NULL DEFAULT 0,
  total_goals        INTEGER NOT NULL DEFAULT 0,
  total_win_streak   INTEGER NOT NULL DEFAULT 0,
  total_missed_goals INTEGER NOT NULL DEFAULT 0,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 2. updated_at trigger ──
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_updated_at ON public.profiles;
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ── 3. Auto-create profile row when user signs up ──
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _username TEXT;
  _suffix   INT := 0;
  _candidate TEXT;
BEGIN
  -- Prefer username from metadata, fall back to email prefix
  _username := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'username'), ''),
    SPLIT_PART(NEW.email, '@', 1)
  );
  -- Make username unique by appending a number if taken
  _candidate := _username;
  LOOP
    BEGIN
      INSERT INTO public.profiles (id, username)
      VALUES (NEW.id, _candidate);
      EXIT; -- success, leave loop
    EXCEPTION WHEN unique_violation THEN
      _suffix := _suffix + 1;
      _candidate := _username || _suffix::TEXT;
    END;
  END LOOP;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ── 4. Row-Level Security ──
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Profiles are publicly readable" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile"   ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile"   ON public.profiles;
DROP POLICY IF EXISTS "Users can upsert own profile"   ON public.profiles;

-- Anyone can read (leaderboard needs this)
CREATE POLICY "Profiles are publicly readable"
  ON public.profiles FOR SELECT
  USING (true);

-- Users can insert their own row
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Users can update their own row — BOTH clauses required by Supabase
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING      (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ── 5. Indexes ──
CREATE INDEX IF NOT EXISTS idx_profiles_total_wins
  ON public.profiles (total_wins DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_total_goals
  ON public.profiles (total_goals DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_total_win_streak
  ON public.profiles (total_win_streak DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_total_missed_goals
  ON public.profiles (total_missed_goals ASC);

-- ── 6. Diagnostic query — run this to verify everything worked ──
-- SELECT schemaname, tablename, rowsecurity FROM pg_tables WHERE tablename = 'profiles';
-- SELECT policyname, cmd, qual, with_check FROM pg_policies WHERE tablename = 'profiles';
-- SELECT trigger_name FROM information_schema.triggers WHERE event_object_table = 'users';
