-- Script para inserir dados com UUIDs

-- Gerar UUID fixo para estabelecimento
DO $$
DECLARE
    est_id UUID := gen_random_uuid();
BEGIN
    -- Inserir estabelecimento
    INSERT INTO estabelecimentos (codigo, nome, endereco, telefone, email, cnpj)
    VALUES (est_id, 'Smash Burguer', 'Rua das Delícias, 123 - Centro', '(11) 99999-0001', 'contato@smashburguer.com', '12.345.678/0001-90')
    ON CONFLICT (codigo) DO NOTHING;

    -- Inserir clientes
    INSERT INTO clientes (codigo, nome, telefone, email, endereco, numero, bairro, cidade, uf, cep, codigo_estabelecimento)
    VALUES 
    (gen_random_uuid(), 'João Silva', '(11) 99999-9999', 'joao@email.com', 'Rua das Flores', '123', 'Centro', 'São Paulo', 'SP', '01234-567', est_id),
    (gen_random_uuid(), 'Maria Oliveira', '(11) 98888-8888', 'maria@email.com', 'Avenida Principal', '456', 'Jardim', 'São Paulo', 'SP', '01234-568', est_id),
    (gen_random_uuid(), 'Pedro Santos', '(11) 97777-7777', 'pedro@email.com', 'Rua Secundária', '789', 'Vila', 'São Paulo', 'SP', '01234-569', est_id),
    (gen_random_uuid(), 'Ana Costa', '(11) 96666-6666', 'ana@email.com', 'Travessa das Rosas', '101', 'Centro', 'São Paulo', 'SP', '01234-570', est_id),
    (gen_random_uuid(), 'Lucas Ferreira', '(11) 95555-5555', 'lucas@email.com', 'Rua das Palmeiras', '202', 'Jardim', 'São Paulo', 'SP', '01234-571', est_id),
    (gen_random_uuid(), 'Fernanda Lima', '(11) 94444-4444', 'fernanda@email.com', 'Avenida das Árvores', '303', 'Vila', 'São Paulo', 'SP', '01234-572', est_id),
    (gen_random_uuid(), 'Rafael Almeida', '(11) 93333-3333', 'rafael@email.com', 'Rua dos Jardins', '404', 'Centro', 'São Paulo', 'SP', '01234-573', est_id)
    ON CONFLICT (codigo) DO NOTHING;

    -- Inserir produtos (exemplo com 4 produtos)
    INSERT INTO produtos (codigo, codigo_do_estabelecimento, nome_do_produto, descricao, preco, categoria)
    VALUES 
    (gen_random_uuid(), est_id, 'X-Burger Especial', 'Hambúrguer artesanal com queijo, alface e tomate', 25.00, 'Hambúrgueres'),
    (gen_random_uuid(), est_id, 'Batata Frita', 'Batata frita crocante', 12.00, 'Acompanhamentos'),
    (gen_random_uuid(), est_id, 'Smash Duplo', 'Dois hambúrgueres smash com queijo', 32.00, 'Hambúrgueres'),
    (gen_random_uuid(), est_id, 'Refrigerante', 'Refrigerante gelado 350ml', 8.00, 'Bebidas')
    ON CONFLICT (codigo) DO NOTHING;

    -- Para pedido e itens, similarmente
END $$;