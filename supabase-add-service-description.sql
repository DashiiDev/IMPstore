-- Add service_description column to chats table
ALTER TABLE chats ADD COLUMN IF NOT EXISTS service_description TEXT;

-- Verify column was added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'chats' 
AND column_name = 'service_description';
