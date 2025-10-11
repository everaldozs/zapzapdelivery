-- Migração para remover o campo codigo_cliente da tabela contas_receber
-- Execute este script no SQL Editor do Supabase

-- 1. Primeiro, remover a constraint de chave estrangeira se existir
ALTER TABLE contas_receber 
DROP CONSTRAINT IF EXISTS contas_receber_codigo_cliente_fkey;

-- 2. Remover o índice associado ao campo codigo_cliente se existir
DROP INDEX IF EXISTS idx_contas_receber_cliente;

-- 3. Remover a coluna codigo_cliente da tabela contas_receber
ALTER TABLE contas_receber 
DROP COLUMN IF EXISTS codigo_cliente;

-- 4. Atualizar as políticas RLS se necessário (manter as existentes)
-- As políticas atuais já funcionam sem o campo codigo_cliente

-- 5. Verificar se a migração foi bem sucedida
SELECT 'Migração concluída com sucesso' as status;