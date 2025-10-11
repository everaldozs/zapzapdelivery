# Padrão de Cores para Botões - ZapZap Delivery

## 🎨 Cores Padronizadas

### Botões de Confirmação/Ação Principal
- **Cor:** `#22C55E` (Verde)
- **Hover:** `#16A34A` (Verde mais escuro)
- **Uso:** Cadastrar, Salvar, Atualizar, Confirmar, Novo

### Botões de Exclusão/Remoção
- **Cor:** `bg-red-600` (Vermelho padrão Tailwind)
- **Hover:** `bg-red-700`
- **Uso:** Excluir, Remover, Deletar

### Botões de Cancelamento/Secundários
- **Cor:** `bg-gray-600` ou `bg-white` com borda
- **Hover:** `bg-gray-700` ou `bg-gray-50`
- **Uso:** Cancelar, Voltar

## 📝 Implementação

### Botão de Confirmação (Verde)
```jsx
<button
  style={{ backgroundColor: '#22C55E' }}
  className="px-4 py-2 text-sm font-medium text-white border border-transparent rounded-lg hover:bg-green-600 focus:ring-2 focus:ring-green-500 transition-colors"
  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#16A34A'}
  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#22C55E'}
>
  Confirmar
</button>
```

### Botão de Exclusão (Vermelho)
```jsx
<button
  className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-lg hover:bg-red-700 focus:ring-2 focus:ring-red-500 transition-colors"
>
  Excluir
</button>
```

# Padrões de Cores para Botões de Formulários de Listagem

## Cores Padrão Definidas

### Botões de Visualização
Esta cor deve ser aplicada em:
- Botões de visualização de registros
- Botões com ícone de olho (Eye)

### Botões Gerais de Listagem
- **Cor de Fundo**: `#DBFCE7` (verde claro)
- **Cor do Texto**: `#065f46` (verde escuro)
- **Cor da Borda**: `#DBFCE7` (mesma cor do fundo)

### Botões de Visualização
```jsx
style={{ 
  backgroundColor: '#193CB8', 
  color: '#ffffff', 
  border: '1px solid #193CB8' 
}}
```

### Botões de Filtro
- **Cor de Fundo**: `#616262` (cinza escuro)
- **Cor do Texto**: `#ffffff` (branco)
- **Cor da Borda**: `#616262` (mesma cor do fundo)

### Botões de Visualização
- **Cor de Fundo**: `#193CB8` (azul)
- **Cor do Texto**: `#ffffff` (branco)
- **Cor da Borda**: `#193CB8` (mesma cor do fundo)

### Botões de Criação (Novo, Cadastrar, Criar)
- **Cor de Fundo**: `#00A63E` (verde médio)
- **Cor do Texto**: `#ffffff` (branco)
- **Cor da Borda**: `#00A63E`
- **Cor hover**: `#008A36` (verde mais escuro)

## Aplicação

### Botões Gerais
Esta cor deve ser aplicada em botões de listagem como:
- Botões de atualização
- Botões de paginação
- Botões de ação em tabelas (Editar, Visualizar)
- Botões de navegação (Voltar)

### Botões de Criação
A cor verde médio deve ser aplicada em:
- Botões de ação principal (Novo, Criar, Adicionar, Cadastrar)
- Botões de criação de novos registros

### Botões de Filtro
A cor cinza escura deve ser aplicada especificamente em:
- Botões "Filtrar" em formulários de busca
- Botões de aplicação de filtros

## Implementação

### Botões Gerais
```jsx
style={{ 
  backgroundColor: '#DBFCE7', 
  color: '#065f46', 
  border: '1px solid #DBFCE7' 
}}
```

### Botões de Criação
```jsx
style={{ 
  backgroundColor: '#00A63E', 
  color: '#ffffff', 
  border: '1px solid #00A63E' 
}}
onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#008A36'}
onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#00A63E'}
```

### Botões de Filtro
```jsx
style={{ 
  backgroundColor: '#616262', 
  color: '#ffffff', 
  border: '1px solid #616262' 
}}
```

## Arquivos Já Atualizados
- ✅ ListarUsuarios.tsx - Botões Novo Usuário, Editar, Paginação
- ✅ ListagemTiposUsuarios.tsx - Botões Novo Tipo, Atualizar, Editar + **Botão Filtrar (#616262)**
- ✅ ListagemEstabelecimentos.tsx - Botões Atualizar, Novo Estabelecimento, Visualizar (#193CB8), Editar, Paginação
- ✅ ListagemTipoUsuario.tsx - Botão Voltar para lista
- ✅ FormularioTipoUsuario.tsx - Botão Cadastrar
- ✅ FormularioUsuario.tsx - Botão Cadastrar
- ✅ FormularioEstabelecimento.tsx - Botão Cadastrar

## Hierarquia Visual
- **Botões de criação**: `#00A63E` - Ações primárias de criação
- **Botões de visualização**: `#193CB8` - Ações de visualização de dados
- **Botões gerais**: `#DBFCE7` - Ações secundárias de listagem
- **Botões de filtro**: `#616262` - Ações de filtro/busca
- **Botões de exclusão**: Vermelho - Ações destrutivas (mantido)

## Observações
- Botões de exclusão mantêm a cor vermelha para indicar ação destrutiva
- Botões de filtro usam cor cinza escura para diferenciá-los dos botões de ação
- Botões de criação usam verde médio para destacar ações primárias
- Esta padronização deve ser seguida em todos os novos formulários de listagem
- As cores foram escolhidas para proporcionar boa legibilidade e hierarquia visual

## ✅ Componentes Atualizados
- ✅ FormularioTipoUsuario.tsx - Botão Cadastrar/Atualizar
- ✅ ListagemTiposUsuarios.tsx - Botão Novo Tipo
- ✅ DatabaseAnalysis.tsx - Botão Atualizar
- ✅ Login.tsx - Botão Entrar
- ✅ Modal de exclusão mantém cor vermelha padrão

## 🔄 Manter Consistência
Sempre usar essas cores para manter a consistência visual em toda a aplicação.