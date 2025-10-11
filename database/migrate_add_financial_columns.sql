-- Migração para adicionar colunas faltantes nas tabelas financeiras
-- Execute este SQL no SQL Editor do Supabase: https://supabase.com/dashboard/project/chltyyagyhebmnnjvgwl/sql

-- Adicionar colunas faltantes na tabela contas_pagar
ALTER TABLE contas_pagar 
ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'pendente',
ADD COLUMN IF NOT EXISTS forma_pagamento VARCHAR(50),
ADD COLUMN IF NOT EXISTS codigo_fornecedor VARCHAR(50),
ADD COLUMN IF NOT EXISTS observacao TEXT,
ADD COLUMN IF NOT EXISTS comprovante_url TEXT;

-- Adicionar colunas faltantes na tabela contas_receber (para consistência)
ALTER TABLE contas_receber 
ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'pendente',
ADD COLUMN IF NOT EXISTS forma_recebimento VARCHAR(50),
ADD COLUMN IF NOT EXISTS observacao TEXT,
ADD COLUMN IF NOT EXISTS comprovante_url TEXT;

-- Criar índices para melhor performance (se não existirem)
CREATE INDEX IF NOT EXISTS idx_contas_pagar_status ON contas_pagar(status);
CREATE INDEX IF NOT EXISTS idx_contas_pagar_vencimento ON contas_pagar(data_vencimento);
CREATE INDEX IF NOT EXISTS idx_contas_receber_status ON contas_receber(status);
CREATE INDEX IF NOT EXISTS idx_contas_receber_vencimento ON contas_receber(data_vencimento);

-- Verificar as alterações aplicadas
SELECT 
    table_name, 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name IN ('contas_pagar', 'contas_receber')
    AND column_name IN ('status', 'forma_pagamento', 'forma_recebimento', 'codigo_fornecedor', 'observacao', 'comprovante_url')
ORDER BY table_name, column_name;