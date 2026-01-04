# ⚡ Teste Rápido da API

## 🚀 Iniciar a API

```bash
npm start
```

## 🧪 Teste Básico (1 comando)

```bash
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.amazon.com/dp/B08N5WRWNW"}'
```

## 📋 Teste Automatizado

Execute todos os testes:

```bash
npm test
```

Ou:

```bash
node test_api.js
```

## 🎯 Teste com URL Personalizada

Substitua `YOUR_URL` pela URL do produto que deseja testar:

```bash
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{"url": "YOUR_URL"}'
```

## ✅ Verificar se Funcionou

```bash
# Listar produtos criados
curl http://localhost:3000/api/links

# Verificar saúde da API
curl http://localhost:3000/health
```

## 🔍 Exemplo Completo

```bash
# 1. Criar produto
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.amazon.com/dp/B08N5WRWNW"}'

# 2. Listar produtos
curl http://localhost:3000/api/links

# 3. Buscar produto por ID (substitua 1 pelo ID retornado)
curl http://localhost:3000/api/links/1

# 4. Buscar com conversão para USD
curl "http://localhost:3000/api/links/1?currency=USD"
```

## 📝 URLs de Teste

- Amazon: `https://www.amazon.com/dp/B08N5WRWNW`
- Mercado Livre: `https://produto.mercadolivre.com.br/MLB-123456789`
- Magazine Luiza: `https://www.magazineluiza.com.br/produto/123456`

## ⚠️ Nota

Algumas URLs podem não retornar dados completos dependendo das políticas de scraping do site. A API usa Microlink.io que tenta extrair o máximo de informações possível.

