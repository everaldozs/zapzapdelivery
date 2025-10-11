# 🔒 Documentação de Criptografia do .env.local

## Visão Geral

Este sistema de criptografia foi desenvolvido para proteger as chaves secretas do Supabase e outras informações sensíveis contidas no arquivo `.env.local`. O sistema utiliza criptografia AES-256-CBC para garantir a segurança dos dados.

## 📁 Arquivos do Sistema

### Scripts de Criptografia
- **`scripts/encrypt-env-auto.js`** - Script automatizado para criptografar o .env.local
- **`scripts/decrypt-env.js`** - Script para descriptografar e restaurar o .env.local
- **`scripts/encrypt-env.js`** - Script interativo com senha personalizada (alternativo)

### Arquivos Gerados
- **`.env.local.encrypted`** - Arquivo com as chaves criptografadas
- **`.env.key`** - Chave de descriptografia (MANTER SEGURO!)
- **`.env.local`** - Arquivo original com as chaves (mover para local seguro após criptografia)

## 🚀 Como Usar

### 1. Criptografar o arquivo .env.local

```bash
# Método automatizado (recomendado)
node scripts/encrypt-env-auto.js
```

**O que acontece:**
- ✅ Lê o arquivo `.env.local` atual
- ✅ Gera uma chave de criptografia aleatória
- ✅ Criptografa o conteúdo usando AES-256-CBC
- ✅ Salva o arquivo criptografado como `.env.local.encrypted`
- ✅ Salva a chave de descriptografia em `.env.key`

### 2. Descriptografar quando necessário

```bash
# Para restaurar o arquivo .env.local
node scripts/decrypt-env.js
```

**O que acontece:**
- ✅ Lê o arquivo `.env.local.encrypted`
- ✅ Usa a chave do arquivo `.env.key`
- ✅ Descriptografa e restaura o arquivo `.env.local`

## 🔐 Segurança e Boas Práticas

### ⚠️ IMPORTANTE - Arquivos Sensíveis

| Arquivo | Sensibilidade | Ação Recomendada |
|---------|---------------|-------------------|
| `.env.local` | 🔴 CRÍTICO | Mover para local seguro após criptografia |
| `.env.key` | 🔴 CRÍTICO | Nunca compartilhar, manter em local seguro |
| `.env.local.encrypted` | 🟡 MÉDIO | Pode ser versionado, mas sem a chave é inútil |

### 📋 Checklist de Segurança

- [ ] ✅ Arquivo `.env.local` original movido para local seguro
- [ ] ✅ Arquivo `.env.key` armazenado separadamente
- [ ] ✅ Nunca compartilhar a chave de descriptografia
- [ ] ✅ Fazer backup da chave em local diferente
- [ ] ✅ Verificar se `.gitignore` exclui arquivos sensíveis

## 🛡️ Proteções Implementadas

### Exclusões no .gitignore
```
.env*
.env.local
.env.local.encrypted
.env.key
backup*/
*.backup
*.bak
```

### Algoritmo de Criptografia
- **Algoritmo:** AES-256-CBC
- **Chave:** 256 bits (32 bytes) gerada aleatoriamente
- **IV:** 128 bits (16 bytes) gerado aleatoriamente
- **Formato:** IV:DadosCriptografados (separados por ':')

## 🔄 Fluxo de Trabalho Recomendado

### Desenvolvimento Local
1. **Primeira vez:**
   ```bash
   node scripts/encrypt-env-auto.js
   # Move .env.local para local seguro
   # Mantém .env.key em local seguro
   ```

2. **Quando precisar das chaves:**
   ```bash
   node scripts/decrypt-env.js
   # Usa as chaves normalmente
   # Criptografa novamente quando terminar
   ```

3. **Ao finalizar o trabalho:**
   ```bash
   node scripts/encrypt-env-auto.js
   # Remove .env.local do diretório de trabalho
   ```

### Compartilhamento de Projeto
1. ✅ Compartilhe apenas o arquivo `.env.local.encrypted`
2. ❌ NUNCA compartilhe `.env.key` ou `.env.local`
3. 📞 Comunique a chave por canal seguro separado

## 🆘 Recuperação de Emergência

### Se perder a chave (.env.key)
1. 🔍 Procure em backups seguros
2. 📱 Verifique se salvou em outro local
3. 🆘 Como último recurso, recrie as chaves no Supabase

### Se o arquivo criptografado for corrompido
1. 🔍 Verifique backups do `.env.local.encrypted`
2. 📂 Use o arquivo `.env.local` original se ainda tiver
3. 🔄 Recriptografe usando o script

## 📊 Conteúdo Protegido

O sistema protege as seguintes informações sensíveis:

```env
NEXT_PUBLIC_SUPABASE_URL=https://chltyyagyhebmnnjvgwl.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
JWT_SECRET=zapdelivery-super-secret-key-2025
```

## 🔧 Troubleshooting

### Erro: "Arquivo .env.local não encontrado"
- ✅ Verifique se está no diretório correto do projeto
- ✅ Certifique-se de que o arquivo existe

### Erro: "Arquivo .env.key não encontrado"
- ✅ Execute primeiro o script de criptografia
- ✅ Verifique se a chave não foi movida

### Erro: "Formato do arquivo criptografado inválido"
- ✅ Arquivo pode estar corrompido
- ✅ Verifique se foi editado manualmente
- ✅ Use backup se disponível

## 📞 Suporte

Para dúvidas ou problemas:
1. 📖 Consulte esta documentação
2. 🔍 Verifique os logs de erro dos scripts
3. 🛠️ Execute os scripts em modo debug se necessário

---

**⚠️ LEMBRE-SE:** A segurança das suas chaves depende de manter os arquivos `.env.local` e `.env.key` em locais seguros e separados!