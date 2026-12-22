-- Create chats table
CREATE TABLE IF NOT EXISTS chats (
  chat_id TEXT PRIMARY KEY,
  game TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  current_rank TEXT,
  desired_rank TEXT,
  initial_rank TEXT,
  current_division INTEGER DEFAULT 1,
  progress INTEGER DEFAULT 0,
  service_description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id BIGSERIAL PRIMARY KEY,
  chat_id TEXT NOT NULL,
  sender TEXT NOT NULL,
  sender_name TEXT,
  sender_image TEXT,
  sender_role TEXT,
  text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Disable RLS
ALTER TABLE chats DISABLE ROW LEVEL SECURITY;
ALTER TABLE messages DISABLE ROW LEVEL SECURITY;

-- Grant permissions
GRANT ALL ON chats TO anon;
GRANT ALL ON messages TO anon;
GRANT ALL ON SEQUENCE messages_id_seq TO anon;

