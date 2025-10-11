# ZapZap Delivery

Sistema web para gestão de pedidos, produtos, clientes e entregas, desenvolvido em Next.js (App Router) com integração ao Supabase.

## Visão Geral

- Frontend em Next.js (TypeScript)
- Autenticação via JWT, armazenamento em localStorage e verificação por cabeçalho Authorization Bearer
- Módulos: Área do Entregador, Área do Cliente, Administração (Usuários, Estabelecimentos, Produtos, Categorias, Pedidos, Financeiro), Notificações
- Scripts de suporte para criação/migração de banco e testes locais

## Principais Funcionalidades

- Autenticação de usuários (login, verificação, logout)
- Gestão de pedidos: criação, listagem, contagem, detalhamento e atualização de status
- Fluxo do entregador: aceitar pedido, ver pedidos disponíveis, acompanhar “Meus Pedidos”, histórico e marcar como entregue
- Área do cliente: endereços e pedidos
- Cadastro e gestão: clientes, produtos, categorias, estabelecimentos, entregadores, fornecedores e tipos de usuários/estabelecimentos
- Módulos financeiros (contas a pagar/receber) e vendas por categoria
- Exportação/Importação de produtos
- Notificações

## Fluxos Principais

1) Autenticação
- POST /api/auth/login: recebe credenciais, gera token JWT e armazena no localStorage
- GET /api/auth/verify: valida token (via Authorization ou cookies)
- POST /api/auth/logout: encerra sessão

2) Entregador
- GET /api/area-entregador/pedidos-disponiveis: listar pedidos para aceitar
- POST /api/area-entregador/aceitar-pedido: aceitar um pedido
- GET /api/area-entregador/meus-pedidos: acompanhar pedidos em andamento
- GET /api/area-entregador/historico: histórico de entregas
- PUT /api/pedidos/[codigo]: marcar como entregue (apenas campo status). Há verificação de permissão para garantir que somente o entregador responsável modifica o pedido.

3) Pedidos (geral)
- GET /api/pedidos: listar
- GET /api/pedidos/count: contagem
- GET /api/pedidos/completos: listagem agregada
- GET/PUT /api/pedidos/[codigo]: detalhar/atualizar um pedido específico
- GET /api/itens-pedido: itens do pedido

4) Cadastros
- Categorias: GET /api/categorias, GET/PUT /api/categorias/[codigo]
- Produtos: GET/POST /api/produtos, GET/PUT /api/produtos/[codigo], GET /api/produtos/exportar, POST /api/produtos/importar
- Clientes: GET/POST /api/clientes, GET/PUT /api/clientes/[codigo], GET /api/clientes/count
- Estabelecimentos: GET/POST /api/estabelecimentos, GET/PUT /api/estabelecimentos/[codigo]; utilitários: /api/estabelecimentos/[codigo]/create-admin e /api/estabelecimentos/[codigo]/credenciais
- Entregadores: GET/POST /api/entregadores
- Fornecedores: GET/POST /api/fornecedores
- Usuários: GET/POST /api/usuarios, GET/PUT /api/usuarios/[codigo], utilitários: /api/usuarios/create-admin, /api/usuarios/list, /api/usuarios/setup-table, /api/usuarios/update-tipo
- Tipos: /api/tipos-usuarios, /api/tipos-usuarios/[codigo], /api/tipos-estabelecimentos

5) Financeiro e Vendas
- Contas a pagar: /api/contas-pagar
- Contas a receber: /api/contas-receber
- Vendas por categoria: /api/vendas/categoria

6) Área do Cliente
- Endereços: /api/area-cliente/enderecos
- Pedidos do cliente: /api/area-cliente/pedidos

7) Outras Rotas
- Notificações: /api/notificacoes
- Setup de banco: /api/setup-database
- Análise de banco: /api/analyze-database
- Verificações auxiliares: /api/check-usuario-table

## Estrutura de Pastas (resumo)
- src/app/api: rotas HTTP (App Router)
- src/app/areaentregador e areacliente: páginas e fluxos específicos
- src/components: componentes UI
- src/contexts: contexto de autenticação e toasts
- src/lib: utilitários (auth-utils, supabase)
- scripts e database: automações de migração, criação de tabelas e dados de exemplo

## Execução
- npm run dev
- Acesse: http://localhost:3000 (ou portas configuradas)
- Variáveis de ambiente: .env.local (não versionar segredos)

## Segurança
- Tokens JWT não devem ser expostos
- Sempre enviar Authorization: Bearer <token>
- Atualização de pedidos restringe alteração ao campo status e valida permissões do entregador responsável

## Testes e Ferramentas
- scripts/login_and_verify.js, test_login_entregador.js: autenticação
- test_entregador.js, test_complete_entregador_flow.js: fluxo completo do entregador
- diagnose-aceitar-pedido.js e check_*: diagnósticos e verificação de estrutura

## Backup e Restauração
- Backup padrão em c:\zapzapdelivery\backup01 (sem node_modules/.next/.git)
- Para restaurar: copiar conteúdo, rodar npm install, configurar .env e executar npm run dev

## Observações
- Projeto em evolução contínua com melhorias na segurança de rotas críticas (ex.: PUT /api/pedidos/[codigo])
- Evite commitar segredos e artefatos de build
