# 🌐 URL da API em Produção

## ✅ API Deployada com Sucesso!

**URL da API:** `https://web-production-3495.up.railway.app`

### Endpoints Disponíveis

- **Health Check:** `https://web-production-3495.up.railway.app/health`
- **Listar Produtos:** `https://web-production-3495.up.railway.app/api/links`
- **Adicionar Produto:** `POST https://web-production-3495.up.railway.app/api/links`
- **Buscar Produto por ID:** `GET https://web-production-3495.up.railway.app/api/links/:id`
- **Atualizar Produto:** `PUT https://web-production-3495.up.railway.app/api/links/:id`
- **Deletar Produto:** `DELETE https://web-production-3495.up.railway.app/api/links/:id`
- **Moedas Suportadas:** `https://web-production-3495.up.railway.app/api/moedas`

### ✅ App Flutter Atualizado

O arquivo `gimie_app/lib/services/api_service.dart` já foi atualizado com a URL de produção.

---

## 🧪 Testar a API

### 1. Health Check

```bash
curl https://web-production-3495.up.railway.app/health
```

**Resposta esperada:**
```json
{
  "status": "ok",
  "timestamp": "2025-12-12T...",
  "database": "connected",
  "productsCount": 0,
  "version": "2.0.0"
}
```

### 2. Listar Produtos

```bash
curl https://web-production-3495.up.railway.app/api/links
```

### 3. Adicionar Produto

```bash
curl -X POST https://web-production-3495.up.railway.app/api/links \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.amazon.com/dp/B08N5WRWNW"}'
```

---

## 📱 Configuração do App Flutter

A URL já está configurada em:
- `gimie_app/lib/services/api_service.dart`

**Linha 9:**
```dart
static const String baseUrl = 'https://web-production-3495.up.railway.app/api';
```

### Para Desenvolvimento Local

Se precisar testar localmente, comente a linha de produção e descomente a linha de desenvolvimento:

```dart
// Produção
// static const String baseUrl = 'https://web-production-3495.up.railway.app/api';

// Desenvolvimento local
static const String baseUrl = 'http://10.0.2.2:3000/api'; // Android Emulator
// static const String baseUrl = 'http://localhost:3000/api'; // iOS Simulator
```

---

## 🔒 Segurança

- ✅ HTTPS ativo (SSL automático do Railway)
- ✅ CORS configurado
- ⚠️ Considerar adicionar autenticação no futuro

---

## 📊 Monitoramento

- **Dashboard Railway:** https://railway.app
- **Logs:** Dashboard → Deployments → Logs
- **Métricas:** Dashboard → Metrics

---

## 🔄 Atualizar URL (se necessário)

Se a URL do Railway mudar:

1. Atualizar `gimie_app/lib/services/api_service.dart`
2. Atualizar este arquivo
3. Fazer commit e push

---

**Última atualização:** Deploy realizado com sucesso! 🎉

