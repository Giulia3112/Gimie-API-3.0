# 🚂 Deploy Rápido no Railway - Passo a Passo

## ⚡ Deploy em 5 Minutos

### Pré-requisitos
- Conta no GitHub
- Código commitado no repositório

---

## 📝 Passo a Passo Visual

### 1. Criar Conta no Railway

1. Acesse: https://railway.app
2. Clique em **"Start a New Project"**
3. Faça login com **GitHub** (recomendado)

### 2. Conectar Repositório

1. Clique em **"New Project"**
2. Selecione **"Deploy from GitHub repo"**
3. Autorize Railway a acessar seus repositórios
4. Selecione o repositório **Gimie-Main**

### 3. Configuração Automática

Railway vai:
- ✅ Detectar Node.js automaticamente
- ✅ Executar `npm install`
- ✅ Executar `npm start`
- ✅ Criar URL pública automaticamente

### 4. Configurar Volume Persistente (IMPORTANTE)

**Por que?** SQLite precisa de armazenamento persistente.

1. No dashboard do Railway, clique no serviço
2. Vá em **Settings** → **Volumes**
3. Clique em **"Add Volume"**
4. Configure:
   - **Mount Path:** `/app/data`
   - **Size:** 1GB (suficiente para MVP)

### 5. Configurar Variáveis de Ambiente

1. Vá em **Settings** → **Variables**
2. Adicione:

```
NODE_ENV=production
DB_PATH=/app/data/database.sqlite
PORT=3000
```

### 6. Obter URL da API

1. Vá em **Settings** → **Domains**
2. Railway fornece URL automática: `seu-projeto.up.railway.app`
3. Copie esta URL

### 7. Atualizar App Flutter

No arquivo `gimie_app/lib/services/api_service.dart`:

```dart
static const String baseUrl = 'https://seu-projeto.up.railway.app/api';
```

---

## ✅ Verificar Deploy

### Teste 1: Health Check (criar endpoint)

Adicione ao `server.js`:

```javascript
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    database: 'connected'
  });
});
```

Teste:
```bash
curl https://seu-projeto.up.railway.app/health
```

### Teste 2: Listar Produtos

```bash
curl https://seu-projeto.up.railway.app/api/links
```

### Teste 3: Adicionar Produto

```bash
curl -X POST https://seu-projeto.up.railway.app/api/links \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.amazon.com/dp/B08N5WRWNW"}'
```

---

## 🔧 Troubleshooting

### Problema: Banco de dados não persiste

**Solução:**
- Verificar se volume está montado em `/app/data`
- Verificar variável `DB_PATH=/app/data/database.sqlite`
- Reiniciar serviço

### Problema: Build falha

**Solução:**
- Verificar logs no Railway dashboard
- Garantir que `package.json` tem script `start`
- Verificar versão do Node.js (Railway usa LTS)

### Problema: API não responde

**Solução:**
- Verificar logs: Dashboard → Deployments → Logs
- Verificar variável `PORT` (Railway pode definir automaticamente)
- Verificar se `server.js` usa `process.env.PORT`

### Problema: CORS errors no app Flutter

**Solução:**
Atualizar CORS no `server.js`:

```javascript
app.use(cors({
  origin: '*', // Ou especificar domínios permitidos
  credentials: true
}));
```

---

## 📊 Monitoramento

### Logs em Tempo Real

1. Dashboard → Deployments
2. Clique no deployment ativo
3. Aba **"Logs"** mostra logs em tempo real

### Métricas

- **CPU Usage:** Dashboard mostra uso de CPU
- **Memory:** Uso de memória em tempo real
- **Network:** Tráfego de rede

### Alertas

1. Settings → Notifications
2. Configurar alertas para:
   - Deploy failures
   - High CPU usage
   - Service downtime

---

## 💰 Custos

### Plano Free Trial
- 500 horas grátis/mês
- $5 crédito grátis

### Plano Hobby ($5/mês)
- 500 horas incluídas
- $0.000463/GB-hora adicional
- Volume storage: $0.25/GB/mês

### Estimativa para MVP
- **Uso típico:** ~$5-10/mês
- **Alto tráfego:** ~$15-20/mês

---

## 🔄 Deploy Automático

Railway faz deploy automático quando você faz push para GitHub!

### Workflow:
1. `git push origin main`
2. Railway detecta mudanças
3. Build automático
4. Deploy automático
5. Zero downtime (rolling updates)

### Desabilitar Auto-Deploy (se necessário):
- Settings → Source → Disable Auto-Deploy

---

## 🎯 Próximos Passos

### 1. Domínio Customizado

1. Settings → Domains → Add Custom Domain
2. Adicionar domínio: `api.gimie.com`
3. Configurar DNS conforme instruções

### 2. Migrar para PostgreSQL (quando escalar)

1. Adicionar serviço PostgreSQL no Railway
2. Atualizar `database.js`
3. Migrar dados do SQLite

### 3. Adicionar CI/CD

Railway já faz isso, mas você pode adicionar:
- Testes antes do deploy
- Preview deployments
- Staging environment

---

## 📚 Recursos

- **Documentação:** https://docs.railway.app
- **Status:** https://status.railway.app
- **Discord:** https://discord.gg/railway
- **Exemplos:** https://github.com/railwayapp

---

## ✅ Checklist Final

- [ ] Conta Railway criada
- [ ] Repositório conectado
- [ ] Deploy bem-sucedido
- [ ] Volume persistente configurado
- [ ] Variáveis de ambiente configuradas
- [ ] URL da API copiada
- [ ] App Flutter atualizado com nova URL
- [ ] Testes de endpoints passando
- [ ] Logs monitorados
- [ ] Domínio customizado (opcional)

---

**🎉 Pronto! Sua API está no ar!**

