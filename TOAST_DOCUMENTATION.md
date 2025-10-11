# Sistema de Toasts - Documentação

## Visão Geral

O sistema de toasts foi implementado para fornecer feedback visual consistente ao usuário em toda a aplicação. Ele substitui os antigos sistemas de notificação manual (alerts, notificações customizadas) por uma solução centralizada e reutilizável.

## Arquitetura

### ToastContext (`src/contexts/ToastContext.tsx`)

O contexto centraliza o gerenciamento de toasts e fornece:

- **showSuccess(message: string)**: Exibe toast de sucesso (verde)
- **showError(message: string)**: Exibe toast de erro (vermelho)
- **showInfo(message: string)**: Exibe toast informativo (azul)
- **showWarning(message: string)**: Exibe toast de aviso (amarelo)

### ToastProvider (`src/contexts/ToastContext.tsx`)

Componente que deve envolver a aplicação para fornecer o contexto de toasts.

### Toast Component (`src/components/Toast.tsx`)

Componente visual que renderiza os toasts com:
- Ícones apropriados para cada tipo
- Animações de entrada e saída
- Auto-dismiss após 5 segundos
- Suporte a tema claro/escuro

## Como Usar

### 1. Importar o Hook

```tsx
import { useToast } from '@/contexts/ToastContext';
```

### 2. Usar no Componente

```tsx
export default function MeuComponente() {
  const { showSuccess, showError, showInfo, showWarning } = useToast();

  const handleSuccess = () => {
    showSuccess('Operação realizada com sucesso!');
  };

  const handleError = () => {
    showError('Erro ao realizar operação');
  };

  // ... resto do componente
}
```

## Padrões de Uso

### Operações CRUD

#### Criação
```tsx
try {
  const response = await fetch('/api/recurso', {
    method: 'POST',
    body: JSON.stringify(dados)
  });
  
  if (response.ok) {
    showSuccess('Recurso criado com sucesso!');
  } else {
    showError('Erro ao criar recurso');
  }
} catch (error) {
  showError('Erro interno do servidor');
}
```

#### Atualização
```tsx
try {
  const response = await fetch(`/api/recurso/${id}`, {
    method: 'PUT',
    body: JSON.stringify(dados)
  });
  
  if (response.ok) {
    showSuccess('Recurso atualizado com sucesso!');
  } else {
    showError('Erro ao atualizar recurso');
  }
} catch (error) {
  showError('Erro interno do servidor');
}
```

#### Exclusão
```tsx
try {
  const response = await fetch(`/api/recurso/${id}`, {
    method: 'DELETE'
  });
  
  if (response.ok) {
    showSuccess('Recurso excluído com sucesso!');
  } else {
    showError('Erro ao excluir recurso');
  }
} catch (error) {
  showError('Erro interno do servidor');
}
```

### Carregamento de Dados
```tsx
try {
  const response = await fetch('/api/recursos');
  
  if (response.ok) {
    setDados(response.data);
    // Não mostrar toast para carregamento bem-sucedido
  } else {
    showError('Erro ao carregar dados');
  }
} catch (error) {
  showError('Erro interno do servidor');
}
```

### Validações
```tsx
const validarFormulario = () => {
  if (!email) {
    showWarning('Email é obrigatório');
    return false;
  }
  
  if (!senha) {
    showWarning('Senha é obrigatória');
    return false;
  }
  
  return true;
};
```

## Componentes Migrados

### ✅ Usuários
- `GerenciadorUsuarios.tsx`
- `ListarUsuarios.tsx`

### ✅ Tipos de Usuários
- `ListagemTipoUsuario.tsx`
- `CadastroTipoUsuario.tsx`

### ✅ Estabelecimentos
- `EdicaoEstabelecimento.tsx`
- `CadastroEstabelecimento.tsx`
- `ListagemEstabelecimentos.tsx`

## Boas Práticas

### ✅ Fazer
- Usar mensagens claras e específicas
- Mostrar toast de sucesso após operações bem-sucedidas
- Mostrar toast de erro quando operações falham
- Usar `showWarning` para validações
- Usar `showInfo` para informações gerais

### ❌ Não Fazer
- Não mostrar toast para carregamento bem-sucedido de dados
- Não usar múltiplos toasts simultâneos desnecessariamente
- Não usar mensagens genéricas demais
- Não misturar sistema de toasts com alerts/confirms

## Configuração

### Layout Principal (`src/app/layout.tsx`)

```tsx
import { ToastProvider } from '@/contexts/ToastContext';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
```

## Personalização

### Duração
Por padrão, os toasts desaparecem após 5 segundos. Para alterar:

```tsx
// Em ToastContext.tsx
const TOAST_DURATION = 3000; // 3 segundos
```

### Posicionamento
Os toasts aparecem no canto superior direito. Para alterar:

```tsx
// Em Toast.tsx
<div className="fixed top-4 left-4 z-50"> {/* Canto superior esquerdo */}
```

### Estilos
Os toasts seguem o design system da aplicação com suporte a tema claro/escuro.

## Troubleshooting

### Toast não aparece
1. Verificar se `ToastProvider` está envolvendo a aplicação
2. Verificar se `useToast` está sendo usado dentro do contexto
3. Verificar console para erros

### Múltiplos toasts
O sistema permite múltiplos toasts simultâneos, mas use com moderação para não sobrecarregar a UI.

### Performance
O sistema é otimizado e não causa re-renders desnecessários nos componentes que o utilizam.