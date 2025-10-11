# Credenciais de Teste - ZapZap Delivery

## Acesso ao Sistema

Para testar o sistema ZapZap Delivery, utilize as seguintes credenciais:

### Usuário Estabelecimento
- **Email:** contato@smashburguer.com
- **Senha:** 123456
- **Tipo:** Estabelecimento
- **URL:** http://localhost:3001

### Usuário Entregador
- **Email:** entregador@teste.com
- **Senha:** 123456
- **Tipo:** Entregador
- **URL:** http://localhost:3001/areaentregador

## Funcionalidades Testadas

### Estabelecimento
- ✅ Login e autenticação
- ✅ Listagem de produtos
- ✅ Cadastro de produtos
- ✅ Edição de produtos
- ✅ Exclusão de produtos (com toast de sucesso)
- ✅ Ordenação por data de alteração/criação

### Entregador
- ✅ Login e autenticação
- ✅ Visualização de pedidos disponíveis
- ✅ Aceitar pedidos de delivery
- ✅ Busca automática do código do entregador

## Observações
- O usuário estabelecimento tem permissões para gerenciar produtos do "Smash Burguer"
- O usuário entregador está associado à "Marmitaria Bom Prato"
- Todas as operações CRUD de produtos foram testadas e estão funcionando
- O sistema utiliza autenticação JWT com cookies seguros
- Os toasts de notificação estão implementados para feedback do usuário
- Correções implementadas para resolver erros de "Código do pedido e código do entregador são obrigatórios"
- Filtros de busca de pedidos corrigidos para aceitar diferentes formatos de "delivery"

### Última Atualização
Data: 09/10/2025
Status: ✅ Sistema funcionando corretamente com credenciais de entregador