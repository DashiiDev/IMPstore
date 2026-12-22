-- Force disable RLS and remove ALL policies

-- Drop ALL policies on chats
DROP POLICY IF EXISTS "Allow public read on chats" ON chats;
DROP POLICY IF EXISTS "Allow public insert on chats" ON chats;
DROP POLICY IF EXISTS "Allow public update on chats" ON chats;
DROP POLICY IF EXISTS "Allow public delete on chats" ON chats;

-- Drop ALL policies on messages
DROP POLICY IF EXISTS "Allow public read on messages" ON messages;
DROP POLICY IF EXISTS "Allow public insert on messages" ON messages;
DROP POLICY IF EXISTS "Allow public update on messages" ON messages;
DROP POLICY IF EXISTS "Allow public delete on messages" ON messages;

-- Force disable RLS
ALTER TABLE chats DISABLE ROW LEVEL SECURITY;
ALTER TABLE messages DISABLE ROW LEVEL SECURITY;

-- Re-grant permissions
GRANT ALL ON chats TO anon;
GRANT ALL ON messages TO anon;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon;

-- Verify
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('chats', 'messages');
