# 🚀 Guia de Deploy - API Gimie

## 📊 Análise da API

### Características Técnicas:
- **Runtime:** Node.js (Express)
- **Banco de Dados:** SQLite (better-sqlite3) - precisa de armazenamento persistente
- **Dependências Externas:** api.microlink.io (chamadas HTTP)
- **Variáveis de Ambiente:** PORT, DB_PATH (opcional)
- **Arquitetura:** Stateless (exceto pelo banco de dados)

### Requisitos de Hospedagem:
✅ Suporte a Node.js  
✅ Armazenamento persistente (para SQLite ou migração para PostgreSQL)  
✅ SSL/HTTPS automático  
✅ Variáveis de ambiente  
✅ Escalabilidade futura  
✅ Custo-benefício para MVP  

---

## 🏆 Recomendação Principal: **Railway**

### Por que Railway é a melhor opção para MVP?

#### ✅ Vantagens:

1. **Deploy Extremamente Simples**
   - Conecta direto com GitHub
   - Deploy automático a cada push
   - Zero configuração de servidor

2. **Suporte Nativo a SQLite**
   - Volumes persistentes para arquivos SQLite
   - Migração fácil para PostgreSQL depois
   - Backup automático

3. **Custo-Benefício Excelente**
   - **$5/mês** para MVP (500 horas grátis/mês)
   - Sem custos ocultos
   - Escala conforme uso

4. **SSL/HTTPS Automático**
   - Certificado SSL gratuito
   - Domínio customizado fácil

5. **Variáveis de Ambiente**
   - Interface visual simples
   - Secrets management integrado

6. **Escalabilidade Futura**
   - Migração fácil para PostgreSQL
   - Auto-scaling disponível
   - Suporte a múltiplos serviços

7. **Observabilidade**
   - Logs em tempo real
   - Métricas de performance
   - Alertas configuráveis

### 📋 Plano de Deploy no Railway

#### Passo 1: Preparar Projeto

1. **Criar arquivo `Procfile`** (opcional, mas recomendado):
   ```
   web: node server.js
   ```

2. **Atualizar `package.json`** (já está correto):
   ```json
   {
     "scripts": {
       "start": "node server.js"
     }
   }
   ```

3. **Criar `.railwayignore`** (similar ao .gitignore):
   ```
   node_modules/
   .git/
   *.log
   ```

#### Passo 2: Deploy no Railway

1. **Criar conta em [railway.app](https://railway.app)**
   - Login com GitHub (recomendado)

2. **Criar Novo Projeto**
   - "New Project" → "Deploy from GitHub repo"
   - Selecionar repositório do Gimie

3. **Configurar Serviço**
   - Railway detecta automaticamente Node.js
   - Build command: `npm install`
   - Start command: `npm start`

4. **Adicionar Volume Persistente** (para SQLite)
   - Settings → Volumes → "Add Volume"
   - Mount path: `/app/data` (ou `/app`)
   - Isso garante que o banco não seja perdido

5. **Configurar Variáveis de Ambiente**
   - Settings → Variables
   - Adicionar:
     ```
     PORT=3000 (ou deixar Railway definir)
     DB_PATH=/app/data/database.sqlite
     NODE_ENV=production
     ```

6. **Configurar Domínio**
   - Settings → Domains
   - Railway fornece URL automática: `seu-projeto.railway.app`
   - Adicionar domínio customizado (opcional)

#### Passo 3: Testar Deploy

```bash
# Testar endpoint
curl https://seu-projeto.railway.app/api/links

# Testar adicionar produto
curl -X POST https://seu-projeto.railway.app/api/links \
  -H "Content-Type: application/json" \
  -d '{"url": "https://exemplo.com/produto"}'
```

---

## 🔄 Alternativas (Ranking)

### 2️⃣ **Render** ⭐⭐⭐⭐

**Vantagens:**
- Similar ao Railway
- Plano gratuito generoso
- Deploy automático via GitHub

**Desvantagens:**
- SQLite pode ter problemas (recomendam PostgreSQL)
- Menos flexível que Railway

**Quando usar:** Se preferir interface mais simples ou já tiver conta

**Custo:** Gratuito (com limitações) ou $7/mês

---

### 3️⃣ **Fly.io** ⭐⭐⭐⭐

**Vantagens:**
- Excelente para escalabilidade
- Volumes persistentes robustos
- Performance global (edge computing)

**Desvantagens:**
- Configuração mais complexa
- Curva de aprendizado maior

**Quando usar:** Se planeja escalar rapidamente ou precisa de performance global

**Custo:** $0.0000001/GB-hora (muito barato)

---

### 4️⃣ **DigitalOcean App Platform** ⭐⭐⭐

**Vantagens:**
- Integração com PostgreSQL fácil
- Boa documentação
- Preço previsível

**Desvantagens:**
- Mais caro que Railway/Render
- Configuração mais manual

**Quando usar:** Se já usa DigitalOcean ou precisa de mais controle

**Custo:** $5/mês (básico)

---

### 5️⃣ **Vercel/Netlify** ⭐⭐

**Desvantagens:**
- Serverless não funciona bem com SQLite
- Precisaria migrar para banco externo imediatamente
- Não ideal para esta API

**Quando usar:** Apenas se migrar para arquitetura serverless + banco externo

---

## 🔐 Segurança e Boas Práticas

### 1. Variáveis de Ambiente Sensíveis

```bash
# No Railway (Settings → Variables)
NODE_ENV=production
API_KEY_MICROLINK=seu_key_se_necessario
```

### 2. Rate Limiting (Recomendado)

Adicionar ao `server.js`:
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // limite de 100 requests por IP
});

app.use('/api/', limiter);
```

### 3. CORS Configurado

Já está configurado, mas para produção:
```javascript
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  credentials: true
}));
```

### 4. Health Check Endpoint

Adicionar ao `server.js`:
```javascript
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
```

---

## 📈 Migração Futura (Quando Escalar)

### Opção 1: Railway PostgreSQL

1. Adicionar serviço PostgreSQL no Railway
2. Atualizar `database.js` para usar PostgreSQL
3. Migrar dados do SQLite

### Opção 2: Serviços Gerenciados

- **Supabase** (PostgreSQL gerenciado)
- **PlanetScale** (MySQL serverless)
- **Neon** (PostgreSQL serverless)

### Script de Migração

```javascript
// migrate-to-postgres.js
const { Client } = require('pg');
const Database = require('better-sqlite3');

// Ler SQLite
const sqlite = new Database('./database.sqlite');
const produtos = sqlite.prepare('SELECT * FROM produtos').all();

// Escrever PostgreSQL
const pg = new Client(process.env.DATABASE_URL);
await pg.connect();

// Criar tabela e inserir dados
// ...
```

---

## 💰 Comparação de Custos (MVP)

| Plataforma | Custo Mensal | Limitações |
|------------|--------------|------------|
| **Railway** | $5 | 500h grátis/mês |
| **Render** | $7 | Plano gratuito limitado |
| **Fly.io** | ~$1-3 | Pay-as-you-go |
| **DigitalOcean** | $5 | 512MB RAM |
| **Vercel** | $20 | Serverless (não recomendado) |

**Recomendação:** Railway ($5/mês) oferece melhor custo-benefício para MVP.

---

## ✅ Checklist de Deploy

### Antes do Deploy
- [ ] Código no GitHub
- [ ] `.gitignore` configurado
- [ ] `package.json` com script `start`
- [ ] Variáveis de ambiente documentadas
- [ ] Testes locais passando

### Durante Deploy
- [ ] Conta criada na plataforma
- [ ] Repositório conectado
- [ ] Build bem-sucedido
- [ ] Volume persistente configurado (SQLite)
- [ ] Variáveis de ambiente configuradas
- [ ] Domínio/URL funcionando

### Após Deploy
- [ ] Health check respondendo
- [ ] Endpoints testados
- [ ] Banco de dados persistindo
- [ ] Logs monitorados
- [ ] SSL/HTTPS ativo
- [ ] App Flutter conectando corretamente

---

## 🚀 Quick Start - Railway (5 minutos)

```bash
# 1. Instalar Railway CLI (opcional)
npm i -g @railway/cli

# 2. Login
railway login

# 3. Inicializar projeto
railway init

# 4. Deploy
railway up

# 5. Adicionar variáveis
railway variables set NODE_ENV=production
railway variables set DB_PATH=/app/data/database.sqlite

# 6. Adicionar volume
# Via dashboard: Settings → Volumes → Add Volume
```

---

## 📞 Suporte

- **Railway Docs:** https://docs.railway.app
- **Status:** https://status.railway.app
- **Discord:** https://discord.gg/railway

---

**Última atualização:** Recomendação baseada em análise da API atual

