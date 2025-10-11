-- Criação das tabelas para o sistema ZapZap Delivery

-- Tabela de estabelecimentos
CREATE TABLE IF NOT EXISTS estabelecimentos (
    codigo VARCHAR(50) PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    endereco TEXT,
    telefone VARCHAR(20),
    email VARCHAR(255),
    cnpj VARCHAR(18),
    instance VARCHAR(255),
    serverurl VARCHAR(500),
    apikey VARCHAR(500),
    ativo BOOLEAN DEFAULT true,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de clientes
CREATE TABLE IF NOT EXISTS clientes (
    codigo VARCHAR(50) PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    sobrenome VARCHAR(255),
    telefone VARCHAR(20),
    email VARCHAR(255),
    endereco TEXT,
    numero VARCHAR(10),
    bairro VARCHAR(100),
    cidade VARCHAR(100),
    uf VARCHAR(2),
    cep VARCHAR(10),
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de endereços dos clientes
CREATE TABLE IF NOT EXISTS clientes_enderecos (
    id SERIAL PRIMARY KEY,
    codigo_cliente VARCHAR(50) REFERENCES clientes(codigo),
    endereco TEXT NOT NULL,
    numero VARCHAR(10),
    complemento VARCHAR(100),
    bairro VARCHAR(100),
    cidade VARCHAR(100),
    uf VARCHAR(2),
    cep VARCHAR(10),
    principal BOOLEAN DEFAULT false,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de produtos
CREATE TABLE IF NOT EXISTS produtos (
    codigo VARCHAR(50) PRIMARY KEY,
    codigo_do_estabelecimento VARCHAR(50) REFERENCES estabelecimentos(codigo),
    nome_do_produto VARCHAR(255) NOT NULL,
    descricao TEXT,
    preco DECIMAL(10,2) NOT NULL,
    categoria VARCHAR(100),
    ativo BOOLEAN DEFAULT true,
    estoque INTEGER DEFAULT 0,
    estoque_minimo INTEGER DEFAULT 0,
    url_da_imagem TEXT,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_ultima_alteracao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de pedidos
CREATE TABLE IF NOT EXISTS pedidos (
    codigo VARCHAR(50) PRIMARY KEY,
    numero_do_pedido VARCHAR(50) UNIQUE NOT NULL,
    codigo_do_estabelecimento VARCHAR(50) REFERENCES estabelecimentos(codigo),
    codigo_do_cliente VARCHAR(50) REFERENCES clientes(codigo),
    status VARCHAR(50) DEFAULT 'pedindo',
    forma_de_pagamento VARCHAR(50),
    forma_de_entrega VARCHAR(50),
    valor_entrega DECIMAL(10,2) DEFAULT 0,
    observacao TEXT,
    total_do_pedido DECIMAL(10,2),
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de itens do pedido
CREATE TABLE IF NOT EXISTS itens_pedido (
    id SERIAL PRIMARY KEY,
    codigo_pedido VARCHAR(50) REFERENCES pedidos(codigo),
    codigo_produto VARCHAR(50) REFERENCES produtos(codigo),
    quantidade INTEGER NOT NULL,
    preco_unitario DECIMAL(10,2) NOT NULL,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE itens_pedido ADD COLUMN IF NOT EXISTS numero_do_pedido VARCHAR(50);
ALTER TABLE itens_pedido ADD COLUMN IF NOT EXISTS subtotal DECIMAL(10,2);

-- Tabela de usuários
CREATE TABLE IF NOT EXISTS usuarios (
    codigo VARCHAR(50) PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    tipo_usuario VARCHAR(50) DEFAULT 'estabelecimento',
    codigo_do_estabelecimento VARCHAR(50) REFERENCES estabelecimentos(codigo),
    ativo BOOLEAN DEFAULT true,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inserir dados de exemplo

-- Estabelecimento
INSERT INTO estabelecimentos (codigo, nome, endereco, telefone, email, cnpj, instance, serverurl, apikey) VALUES
('EST001', 'Smash Burguer', 'Rua das Delícias, 123 - Centro', '(11) 99999-0001', 'contato@smashburguer.com', '12.345.678/0001-90', 'atendimento', 'https://painelevolution.essolution.com.br', '84288F30A131-46F6-88AB-7CF9D5BFC0EA')
ON CONFLICT (codigo) DO NOTHING;

-- Cliente
INSERT INTO clientes (codigo, nome, sobrenome, telefone, email, endereco, numero, bairro, cidade, uf, cep) VALUES
('CLI001', 'João', 'Silva', '(11) 99999-9999', 'joao@email.com', 'Rua das Flores', '123', 'Centro', 'São Paulo', 'SP', '01234-567')
ON CONFLICT (codigo) DO NOTHING;

-- Endereços dos clientes
INSERT INTO clientes_enderecos (codigo_cliente, endereco, numero, bairro, cidade, uf, cep, principal) VALUES
('CLI001', 'Rua das Flores', '123', 'Centro', 'São Paulo', 'SP', '01234-567', true)
ON CONFLICT DO NOTHING;

-- Produtos
INSERT INTO produtos (codigo, codigo_do_estabelecimento, nome_do_produto, descricao, preco, categoria) VALUES
('PROD001', 'EST001', 'X-Burger Especial', 'Hambúrguer artesanal com queijo, alface e tomate', 25.00, 'Hambúrgueres'),
('PROD002', 'EST001', 'Batata Frita', 'Batata frita crocante', 12.00, 'Acompanhamentos'),
('PROD003', 'EST001', 'Smash Duplo', 'Dois hambúrgueres smash com queijo', 32.00, 'Hambúrgueres'),
('PROD004', 'EST001', 'Refrigerante', 'Refrigerante gelado 350ml', 8.00, 'Bebidas')
ON CONFLICT (codigo) DO NOTHING;

-- Pedido específico 20251002
INSERT INTO pedidos (codigo, numero_do_pedido, codigo_do_estabelecimento, codigo_do_cliente, status, forma_de_pagamento, forma_de_entrega, valor_entrega, observacao, total_do_pedido) VALUES
('PED20251002', '20251002', 'EST001', 'CLI001', 'pedido_confirmado', 'Pix', 'Delivery', 5.00, 'Sem cebola no hambúrguer', 42.00)
ON CONFLICT (codigo) DO NOTHING;

-- Itens do pedido 20251002
INSERT INTO itens_pedido (codigo_pedido, codigo_produto, quantidade, preco_unitario) VALUES
('PED20251002', 'PROD001', 1, 25.00),
('PED20251002', 'PROD002', 1, 12.00)
ON CONFLICT DO NOTHING;

-- Usuário para login
INSERT INTO usuarios (codigo, nome, email, senha_hash, tipo_usuario, codigo_do_estabelecimento) VALUES
('USR001', 'Administrador Smash', 'contato@smashburguer.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'estabelecimento', 'EST001')
ON CONFLICT (codigo) DO NOTHING;