-- ══════════════════════════════════════════════════
--  AIR HOCKEY — Diagnostic Queries
--  Run each block separately in SQL Editor to debug save issues
-- ══════════════════════════════════════════════════

-- 1. Check profiles table exists and see all rows
SELECT * FROM public.profiles ORDER BY created_at DESC LIMIT 20;

-- 2. Check RLS policies are set correctly (should show 3 rows)
SELECT policyname, cmd, qual, with_check
FROM pg_policies
WHERE tablename = 'profiles';

-- 3. Check triggers exist on auth.users (should show on_auth_user_created)
SELECT trigger_name, event_manipulation, event_object_table, action_timing
FROM information_schema.triggers
WHERE event_object_schema = 'auth'
  AND trigger_name = 'on_auth_user_created';

-- 4. Check RLS is enabled on profiles table (should show rowsecurity = true)
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public' AND tablename = 'profiles';

-- 5. Manually insert a test profile to verify RLS allows it
-- (Replace the UUID and username with real values)
-- INSERT INTO public.profiles (id, username)
-- VALUES ('your-user-uuid-here', 'TestPlayer');
