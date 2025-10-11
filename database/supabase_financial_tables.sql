-- Script SQL para criar as tabelas financeiras no Supabase
-- Execute este script no SQL Editor do Supabase

-- Tabela de contas a pagar
CREATE TABLE IF NOT EXISTS contas_pagar (
    codigo UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo_do_estabelecimento UUID REFERENCES estabelecimentos(codigo),
    descricao VARCHAR(255) NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    data_vencimento DATE NOT NULL,
    data_pagamento DATE,
    status VARCHAR(50) DEFAULT 'pendente', -- pendente, pago, cancelado, atrasado
    forma_pagamento VARCHAR(50),
    codigo_fornecedor VARCHAR(50),
    observacao TEXT,
    comprovante_url TEXT,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de contas a receber
CREATE TABLE IF NOT EXISTS contas_receber (
    codigo UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo_do_estabelecimento UUID REFERENCES estabelecimentos(codigo),
    descricao VARCHAR(255) NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    data_vencimento DATE NOT NULL,
    data_recebimento DATE,
    status VARCHAR(50) DEFAULT 'pendente', -- pendente, recebido, cancelado, atrasado
    forma_recebimento VARCHAR(50),
    codigo_cliente UUID REFERENCES clientes(codigo),
    observacao TEXT,
    comprovante_url TEXT,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_contas_pagar_estabelecimento ON contas_pagar(codigo_do_estabelecimento);
CREATE INDEX IF NOT EXISTS idx_contas_pagar_status ON contas_pagar(status);
CREATE INDEX IF NOT EXISTS idx_contas_pagar_vencimento ON contas_pagar(data_vencimento);

CREATE INDEX IF NOT EXISTS idx_contas_receber_estabelecimento ON contas_receber(codigo_do_estabelecimento);
CREATE INDEX IF NOT EXISTS idx_contas_receber_status ON contas_receber(status);
CREATE INDEX IF NOT EXISTS idx_contas_receber_vencimento ON contas_receber(data_vencimento);
CREATE INDEX IF NOT EXISTS idx_contas_receber_cliente ON contas_receber(codigo_cliente);

-- Políticas de segurança RLS (Row Level Security)
ALTER TABLE contas_pagar ENABLE ROW LEVEL SECURITY;
ALTER TABLE contas_receber ENABLE ROW LEVEL SECURITY;

-- Política para contas a pagar - usuários só podem ver/editar contas do seu estabelecimento
CREATE POLICY "Usuários podem gerenciar contas a pagar do seu estabelecimento" ON contas_pagar
    FOR ALL USING (
        codigo_do_estabelecimento IN (
            SELECT codigo_estabelecimento 
            FROM usuarios 
            WHERE auth_user_id = auth.uid()
        )
    );

-- Política para contas a receber - usuários só podem ver/editar contas do seu estabelecimento
CREATE POLICY "Usuários podem gerenciar contas a receber do seu estabelecimento" ON contas_receber
    FOR ALL USING (
        codigo_do_estabelecimento IN (
            SELECT codigo_estabelecimento 
            FROM usuarios 
            WHERE auth_user_id = auth.uid()
        )
    );

-- Dados de exemplo para contas a pagar (usando UUIDs do estabelecimento existente)
INSERT INTO contas_pagar (codigo_do_estabelecimento, descricao, valor, data_vencimento, status, forma_pagamento, observacao) VALUES
((SELECT codigo FROM estabelecimentos LIMIT 1), 'Fornecedor de Carnes - Mensal', 2500.00, '2024-02-15', 'pendente', 'pix', 'Pagamento mensal do fornecedor principal'),
((SELECT codigo FROM estabelecimentos LIMIT 1), 'Aluguel do Estabelecimento', 3200.00, '2024-02-10', 'pendente', 'transferencia', 'Aluguel mensal da loja'),
((SELECT codigo FROM estabelecimentos LIMIT 1), 'Energia Elétrica', 450.00, '2024-02-20', 'pendente', 'debito', 'Conta de luz do mês');

-- Dados de exemplo para contas a receber (usando UUIDs do estabelecimento e cliente existentes)
INSERT INTO contas_receber (codigo_do_estabelecimento, descricao, valor, data_vencimento, status, forma_recebimento, codigo_cliente, observacao) VALUES
((SELECT codigo FROM estabelecimentos LIMIT 1), 'Pedido #001 - João Silva', 85.50, '2024-02-05', 'recebido', 'pix', (SELECT codigo FROM clientes LIMIT 1), 'Pagamento via PIX'),
((SELECT codigo FROM estabelecimentos LIMIT 1), 'Pedido #002 - Maria Santos', 120.00, '2024-02-08', 'pendente', 'dinheiro', (SELECT codigo FROM clientes LIMIT 1), 'Entrega programada'),
((SELECT codigo FROM estabelecimentos LIMIT 1), 'Pedido #003 - Carlos Lima', 95.75, '2024-02-12', 'pendente', 'cartao', (SELECT codigo FROM clientes LIMIT 1), 'Pagamento no cartão');