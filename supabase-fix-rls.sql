-- Fix RLS policies to allow all operations
-- Run this in Supabase SQL Editor

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow public read on chats" ON chats;
DROP POLICY IF EXISTS "Allow public read on messages" ON messages;
DROP POLICY IF EXISTS "Allow public insert on chats" ON chats;
DROP POLICY IF EXISTS "Allow public insert on messages" ON messages;
DROP POLICY IF EXISTS "Allow public update on chats" ON chats;
DROP POLICY IF EXISTS "Allow public update on messages" ON messages;
DROP POLICY IF EXISTS "Allow public delete on chats" ON chats;
DROP POLICY IF EXISTS "Allow public delete on messages" ON messages;

-- Disable RLS entirely (simplest solution for now)
ALTER TABLE chats DISABLE ROW LEVEL SECURITY;
ALTER TABLE messages DISABLE ROW LEVEL SECURITY;

-- Verify RLS is disabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('chats', 'messages');
