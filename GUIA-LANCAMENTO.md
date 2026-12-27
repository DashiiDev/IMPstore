# 🚀 GUIA DE LANÇAMENTO - IMPulse Store

Este guia contém todos os passos necessários para configurar o IMPulse Store para produção.

---

## 📋 Índice

1. [Configurar Stripe em Produção](#1-configurar-stripe-em-produção)
2. [Configurar Supabase RLS](#2-configurar-supabase-rls)
3. [Configurar Variáveis de Ambiente no Vercel](#3-configurar-variaveis-de-ambiente-no-vercel)
4. [Teste Final](#4-teste-final)

---

## 1. CONFIGURAR STRIPE EM PRODUÇÃO

### 1.1 Obter Keys de Produção

1. Acesse o [Stripe Dashboard](https://dashboard.stripe.com/)
2. No canto superior esquerdo, verifique se está em "Test mode"
3. Clique no botão "Test mode" para alternar para "Live mode"
4. Você precisará das seguintes keys:

**Publishable Key (Pública):**
- Vá em Developers → API keys
- Copie a "Publishable key" (começa com `pk_live_`)

**Secret Key (Privada):**
- Na mesma página, clique em "Reveal secret key"
- Copie a "Secret key" (começa com `sk_live_`)

**Webhook Secret:**
- Vá em Developers → Webhooks
- Clique em "Add endpoint"
- Configure: `https://impulsestore.vercel.app/api/webhooks/stripe`
- Selecione os eventos: `checkout.session.completed`
- Copie o "Signing secret" (começa com `whsec_`)

### 1.2 Atualizar Variáveis de Ambiente Local

Abra o arquivo `.env.local` e atualize:

```env
# Stripe (PRODUÇÃO)
STRIPE_PUBLISHABLE_KEY=pk_live_SUA_KEY_AQUI
STRIPE_SECRET_KEY=sk_live_SUA_KEY_AQUI
STRIPE_WEBHOOK_SECRET=whsec_SUA_KEY_AQUI
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_SUA_KEY_AQUI
```

### 1.3 Testar Webhook em Produção

1. No Stripe Dashboard → Webhooks
2. Clique no webhook que você criou
3. Clique em "Send test webhook"
4. Selecione o evento `checkout.session.completed`
5. Verifique se recebeu no seu endpoint

---

## 2. CONFIGURAR SUPABASE RLS

### 2.1 Entender o Estado Atual

Atualmente o RLS está desativado e as permissões são muito permissivas. Precisamos:
- Reabilitar RLS
- Criar políticas de segurança
- Manter permissões mínimas necessárias

### 2.2 Criar Políticas de Segurança

Acesse o Supabase SQL Editor e execute os seguintes comandos:

#### 2.2.1 Reabilitar RLS nas tabelas

```sql
-- Reabilitar RLS
ALTER TABLE chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
```

#### 2.2.2 Criar Política para `chats` (leitores anônimos)

```sql
-- Política para usuários anônimos lerem chats
CREATE POLICY "Users can view chats" ON chats
  FOR SELECT
  TO anon
  USING (true);

-- Política para usuários anônimos inserirem chats
CREATE POLICY "Users can create chats" ON chats
  FOR INSERT
  TO anon
  WITH CHECK (true);
```

#### 2.2.3 Criar Política para `messages` (leitores anônimos)

```sql
-- Política para usuários anônimos lerem messages
CREATE POLICY "Users can view messages" ON messages
  FOR SELECT
  TO anon
  USING (true);

-- Política para usuários anônimos inserirem messages
CREATE POLICY "Users can create messages" ON messages
  FOR INSERT
  TO anon
  WITH CHECK (true);
```

#### 2.2.4 Criar Política para `service_role` (webhook)

```sql
-- Política para service_role (webhook) acessar chats
CREATE POLICY "Service role can manage chats" ON chats
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Política para service_role (webhook) acessar messages
CREATE POLICY "Service role can manage messages" ON messages
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
```

### 2.3 Remover Permissões Excessivas

```sql
-- Remover permissões diretas (já não são necessárias com RLS)
REVOKE ALL ON chats FROM anon;
REVOKE ALL ON messages FROM anon;
REVOKE ALL ON chats FROM service_role;
REVOKE ALL ON messages FROM service_role;
```

### 2.4 Verificar Políticas

```sql
-- Verificar políticas da tabela chats
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'chats';

-- Verificar políticas da tabela messages
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'messages';
```

---

## 3. CONFIGURAR VARIÁVEIS DE AMBIENTE NO VERCEL

### 3.1 Acessar o Painel Vercel

1. Acesse [Vercel Dashboard](https://vercel.com/dashboard)
2. Selecione o projeto `IMPstore`
3. Vá em Settings → Environment Variables

### 3.2 Configurar Variáveis

Adicione as seguintes variáveis:

#### 3.2.1 NextAuth

```
NEXTAUTH_URL=https://impulsestore.vercel.app
NEXTAUTH_SECRET=Gerar um novo (veja abaixo)
```

**Como gerar NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

#### 3.2.2 Stripe (Produção)

```
STRIPE_PUBLISHABLE_KEY=pk_live_SUA_KEY_AQUI
STRIPE_SECRET_KEY=sk_live_SUA_KEY_AQUI
STRIPE_WEBHOOK_SECRET=whsec_SUA_KEY_AQUI
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_SUA_KEY_AQUI
```

#### 3.2.3 Supabase

```
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-publica
SUPABASE_SERVICE_ROLE_KEY=sua-chave-servico
```

#### 3.2.4 OAuth (Google e Discord)

Se você ainda não configurou:

**Google OAuth:**
1. Acesse [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um projeto OAuth 2.0
3. Adicione `https://impulsestore.vercel.app/api/auth/callback/google` como Authorized Redirect URI
4. Copie Client ID e Client Secret

```
GOOGLE_CLIENT_ID=suas_credentials
GOOGLE_CLIENT_SECRET=suas_credentials
```

**Discord OAuth:**
1. Acesse [Discord Developer Portal](https://discord.com/developers/applications)
2. Crie uma aplicação OAuth2
3. Adicione `https://impulsestore.vercel.app/api/auth/callback/discord` como Redirect URI
4. Copie Client ID e Client Secret

```
DISCORD_CLIENT_ID=suas_credentials
DISCORD_CLIENT_SECRET=suas_credentials
```

### 3.3 Redeploy

Após configurar as variáveis:
1. Vá em Deployments no Vercel
2. Clique em "Redeploy"
3. Aguarde o deploy completar

---

## 4. TESTE FINAL

### 4.1 Testar Funcionalidades

#### 4.1.1 Autenticação
- [ ] Login com Google funciona
- [ ] Login com Discord funciona
- [ ] Login com email simulado funciona
- [ ] Logout funciona

#### 4.1.2 Calculadoras
- [ ] RL Calculator mostra preços corretos
- [ ] RLSS Calculator mostra preços corretos
- [ ] Seleção de divisões funciona
- [ ] Imagens de ranks carregam

#### 4.1.3 Checkout
- [ ] Checkout com Stripe funciona (produção)
- [ ] Checkout gratuito ($0) funciona
- [ ] Webhook recebe eventos corretamente
- [ ] Chat é criado após pagamento

#### 4.1.4 Chat
- [ ] Chat carrega mensagens
- [ ] Usuário pode enviar mensagens
- [ ] Booster pode enviar mensagens
- [ ] Boost Progress atualiza ranks
- [ ] Separação RL vs RLSS funciona

#### 4.1.5 Supabase RLS
- [ ] Chats podem ser lidos por usuários anônimos
- [ ] Messages podem ser lidos por usuários anônimos
- [ ] Webhook pode criar chats
- [ ] Webhook pode criar messages

### 4.2 Debug se necessário

Se algo não funcionar:

**Verificar logs do Vercel:**
- Vercel Dashboard → Deployments → Último deploy → Logs

**Verificar logs do Stripe:**
- Stripe Dashboard → Developers → Events

**Verificar logs do Supabase:**
- Supabase Dashboard → Database → Logs

**Debug endpoint:**
- Acesse `https://impulsestore.vercel.app/api/debug/chats`

---

## 📝 Checklist Final

Antes de anunciar o lançamento:

- [ ] Stripe em modo produção configurado
- [ ] Webhook de produção configurado
- [ ] Supabase RLS ativado e testado
- [ ] Todas as variáveis de ambiente no Vercel
- [ ] Google OAuth configurado (opcional)
- [ ] Discord OAuth configurado (opcional)
- [ ] NEXTAUTH_SECRET seguro gerado
- [ ] Páginas legais acessíveis (/terms, /privacy, /refunds)
- [ ] Footer com links funcionando
- [ ] Email de contato atualizado
- [ ] Teste completo realizado

---

## 🎉 Parabéns!

Se você seguiu todos os passos, seu IMPulse Store está pronto para lançamento!

Lembre de:
- Monitorar os primeiros pedidos
- Verificar logs do Stripe e Supabase
- Estar disponível para suporte
- Considerar configurar analytics depois

Boa sorte! 🚀
