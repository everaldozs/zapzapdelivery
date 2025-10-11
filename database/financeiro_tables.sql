-- Tabelas para o módulo financeiro do sistema ZapZap Delivery

-- Tabela de contas a pagar
CREATE TABLE IF NOT EXISTS contas_pagar (
    codigo VARCHAR(50) PRIMARY KEY,
    codigo_do_estabelecimento VARCHAR(50) REFERENCES estabelecimentos(codigo),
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
    codigo VARCHAR(50) PRIMARY KEY,
    codigo_do_estabelecimento VARCHAR(50) REFERENCES estabelecimentos(codigo),
    descricao VARCHAR(255) NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    data_vencimento DATE NOT NULL,
    data_recebimento DATE,
    status VARCHAR(50) DEFAULT 'pendente', -- pendente, recebido, cancelado, atrasado
    forma_recebimento VARCHAR(50),
    codigo_cliente VARCHAR(50) REFERENCES clientes(codigo),
    observacao TEXT,
    comprovante_url TEXT,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para melhorar a performance das consultas
CREATE INDEX IF NOT EXISTS idx_contas_pagar_estabelecimento ON contas_pagar(codigo_do_estabelecimento);
CREATE INDEX IF NOT EXISTS idx_contas_pagar_status ON contas_pagar(status);
CREATE INDEX IF NOT EXISTS idx_contas_pagar_vencimento ON contas_pagar(data_vencimento);

CREATE INDEX IF NOT EXISTS idx_contas_receber_estabelecimento ON contas_receber(codigo_do_estabelecimento);
CREATE INDEX IF NOT EXISTS idx_contas_receber_status ON contas_receber(status);
CREATE INDEX IF NOT EXISTS idx_contas_receber_vencimento ON contas_receber(data_vencimento);
CREATE INDEX IF NOT EXISTS idx_contas_receber_cliente ON contas_receber(codigo_cliente);