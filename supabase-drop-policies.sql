-- Drop ALL existing policies on chats and messages
-- Old permissive policies ("Allow public read/insert/update/delete")
-- were keeping the tables publicly accessible even with RLS enabled.
-- After this, with RLS enabled and zero policies, only the service role
-- (used by API routes) can access the data.

DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT policyname, tablename
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('chats', 'messages')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
  END LOOP;
END $$;

-- Verify: should return 0 rows (no policies left)
SELECT tablename, policyname, permissive, roles, cmd
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('chats', 'messages');

-- Confirm RLS still enabled
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('chats', 'messages');
