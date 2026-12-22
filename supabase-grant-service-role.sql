-- Grant permissions to service_role for webhook
GRANT ALL ON chats TO service_role;
GRANT ALL ON messages TO service_role;

-- Verify permissions
SELECT table_name, grantor, grantee, privilege_type 
FROM information_schema.role_table_grants 
WHERE table_name IN ('chats', 'messages');
