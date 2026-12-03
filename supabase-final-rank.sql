-- Adicionar colunas para salvar rank final
ALTER TABLE chats ADD COLUMN IF NOT EXISTS final_rank TEXT;
ALTER TABLE chats ADD COLUMN IF NOT EXISTS final_division INTEGER DEFAULT 1;
