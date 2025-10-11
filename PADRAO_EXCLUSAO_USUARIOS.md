# PADRÃO OBRIGATÓRIO: Exclusão Dupla de Usuários

## Resumo
**TODA exclusão de usuário DEVE seguir este padrão obrigatório para evitar inconsistências no sistema.**

## Ordem de Exclusão (CRÍTICA)
1. **PRIMEIRO**: Excluir do Supabase Auth
2. **SEGUNDO**: Excluir da tabela `usuarios`

## Por que esta ordem é obrigatória?
- Se excluirmos da tabela primeiro e falhar no Auth, teremos um "usuário órfão" no sistema de autenticação
- Se excluirmos do Auth primeiro e falhar na tabela, o usuário não consegue mais fazer login (mais seguro)
- A ordem Auth → Tabela garante que nunca teremos usuários que podem fazer login mas não existem na base de dados

## Implementação Atual
Localização: `src/app/api/usuarios/[codigo]/route.ts`

### Etapas da Exclusão
1. **Buscar usuário**: Obter email necessário para exclusão do Auth
2. **Excluir do Auth**: Usar `supabaseAdmin.auth.admin.deleteUser()`
3. **Verificar sucesso**: Só prosseguir se Auth foi bem-sucedido
4. **Excluir da tabela**: Remover da tabela `usuarios`

### Tratamento de Erros
- **Falha no Auth**: Cancelar operação completa (não excluir da tabela)
- **Sucesso no Auth + Falha na tabela**: Reportar inconsistência crítica
- **Usuário não existe no Auth**: Considerar como sucesso e prosseguir

### Códigos de Retorno
```json
// Sucesso completo
{
  "success": true,
  "message": "Usuário excluído completamente do sistema",
  "authDeleted": true,
  "tableDeleted": true
}

// Falha no Auth (operação cancelada)
{
  "success": false,
  "error": "Falha ao excluir usuário do sistema de autenticação. Operação cancelada para evitar inconsistências."
}

// Sucesso no Auth, falha na tabela (CRÍTICO)
{
  "success": false,
  "error": "ATENÇÃO: Usuário foi excluído do sistema de autenticação, mas houve falha ao remover da base de dados. Contate o administrador.",
  "authDeleted": true,
  "tableDeleted": false
}
```

## Aplicação em Outros Endpoints
Este padrão deve ser aplicado em:
- Exclusão individual de usuários
- Exclusão em lote de usuários
- Exclusão de estabelecimentos (que pode incluir usuários)
- Qualquer operação que remova usuários do sistema

## Monitoramento
- Logs detalhados em cada etapa
- Identificação clara de sucessos e falhas
- Alertas para inconsistências críticas

## Data de Implementação
Janeiro 2025 - Versão corrigida implementada

---
**IMPORTANTE**: Este padrão é obrigatório e não deve ser alterado sem análise completa dos impactos de segurança e consistência de dados.