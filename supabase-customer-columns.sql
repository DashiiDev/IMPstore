-- Add customer identification columns to chats table
-- Required for chat permission system (only the purchasing customer + boosters/devs can access)

ALTER TABLE chats ADD COLUMN IF NOT EXISTS customer_email TEXT;
ALTER TABLE chats ADD COLUMN IF NOT EXISTS customer_name TEXT;

-- Optional: index for faster lookups by customer email
CREATE INDEX IF NOT EXISTS idx_chats_customer_email ON chats(customer_email);

-- Verify columns were added
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'chats'
AND column_name IN ('customer_email', 'customer_name');
