-- Enable Row Level Security on chat tables
-- All client access now goes through API routes that use the service role key,
-- which bypasses RLS. With RLS enabled and NO policies, the anon/authenticated
-- roles cannot read or write chats/messages/profiles at all.

ALTER TABLE chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Verify RLS is enabled (rownumber should be 't' for all three tables)
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN ('chats', 'messages', 'profiles');
