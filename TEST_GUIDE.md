# 🧪 Guia de Testes - Extração de Dados de Produtos

Este guia mostra como testar a funcionalidade de extração de dados de produtos a partir de URLs.

## 📋 Pré-requisitos

1. API rodando localmente ou em produção
2. Ferramenta para fazer requisições HTTP (curl, Postman, Insomnia, etc.)

## 🚀 Iniciar a API

```bash
npm start
```

A API estará disponível em `http://localhost:3000`

## 🧪 Testes Básicos

### 1. Health Check

Verifique se a API está funcionando:

```bash
curl http://localhost:3000/health
```

**Resposta esperada:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "database": "connected",
  "productsCount": 0,
  "cache": {
    "keys": 0,
    "hits": 0,
    "misses": 0
  },
  "version": "2.0.0",
  "uptime": 10.5
}
```

### 2. Extrair Dados de um Produto (POST)

#### Exemplo 1: Produto da Amazon

```bash
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.amazon.com/dp/B08N5WRWNW"}'
```

#### Exemplo 2: Produto do Mercado Livre

```bash
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{"url": "https://produto.mercadolivre.com.br/MLB-123456789"}'
```

#### Exemplo 3: Produto da Magazine Luiza

```bash
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.magazineluiza.com.br/produto/123456"}'
```

**Resposta esperada:**
```json
{
  "id": 1,
  "nome": "Nome do Produto Extraído",
  "preco": "R$ 99,90",
  "preco_valor": 99.90,
  "moeda": "BRL",
  "imagem": "https://example.com/image.jpg",
  "url": "https://www.example.com/product",
  "created_at": "2024-01-01T00:00:00.000Z",
  "updated_at": "2024-01-01T00:00:00.000Z"
}
```

### 3. Listar Todos os Produtos

```bash
curl http://localhost:3000/api/links
```

**Resposta esperada:**
```json
{
  "count": 1,
  "products": [
    {
      "id": 1,
      "nome": "Nome do Produto",
      "preco": "R$ 99,90",
      "preco_valor": 99.90,
      "moeda": "BRL",
      "imagem": "https://example.com/image.jpg",
      "url": "https://www.example.com/product",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### 4. Buscar Produto por ID

```bash
curl http://localhost:3000/api/links/1
```

### 5. Buscar Produto com Conversão de Moeda

```bash
curl "http://localhost:3000/api/links/1?currency=USD"
```

**Resposta esperada:**
```json
{
  "id": 1,
  "nome": "Nome do Produto",
  "preco_original": "R$ 99,90",
  "preco_original_valor": 99.90,
  "preco_original_moeda": "BRL",
  "preco": "$ 19.98",
  "preco_valor": 19.98,
  "moeda": "USD",
  "exchange_rate": 0.2004,
  "conversion_timestamp": "2024-01-01T00:00:00.000Z",
  "imagem": "https://example.com/image.jpg",
  "url": "https://www.example.com/product"
}
```

## 🧪 Testes de Validação

### Teste 1: URL Inválida

```bash
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{"url": "url-invalida"}'
```

**Resposta esperada (400):**
```json
{
  "error": "URL inválida",
  "details": "URL inválida. Deve começar com http:// ou https://"
}
```

### Teste 2: URL Vazia

```bash
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{"url": ""}'
```

**Resposta esperada (400):**
```json
{
  "error": "URL inválida",
  "details": "URL não pode estar vazia"
}
```

### Teste 3: Sem URL no Body

```bash
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{}'
```

**Resposta esperada (400):**
```json
{
  "error": "URL inválida",
  "details": "URL é obrigatória e deve ser uma string"
}
```

### Teste 4: Produto Duplicado

Tente adicionar o mesmo produto duas vezes:

```bash
# Primeira vez
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.example.com/product"}'

# Segunda vez (deve retornar o produto existente)
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.example.com/product"}'
```

**Resposta esperada (200):**
O produto existente será retornado (não cria duplicado).

## 🧪 Testes de Rate Limiting

### Teste: Exceder Limite de Criação

Tente criar mais de 10 produtos em 1 minuto:

```bash
for i in {1..15}; do
  curl -X POST http://localhost:3000/api/links \
    -H "Content-Type: application/json" \
    -d "{\"url\": \"https://www.example.com/product-$i\"}"
  echo ""
done
```

**Resposta esperada (429) após 10 requisições:**
```json
{
  "error": "Limite de criação de produtos excedido. Tente novamente em 1 minuto.",
  "retryAfter": "1 minuto"
}
```

## 🧪 Testes de Conversão de Moedas

### Teste 1: Converter Valor

```bash
curl -X POST http://localhost:3000/api/convert \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 100,
    "from": "BRL",
    "to": "USD"
  }'
```

**Resposta esperada:**
```json
{
  "originalAmount": 100,
  "convertedAmount": 20.00,
  "fromCurrency": "BRL",
  "toCurrency": "USD",
  "exchangeRate": 0.2000,
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Teste 2: Obter Taxas de Câmbio

```bash
curl http://localhost:3000/api/exchange-rates
```

**Resposta esperada:**
```json
{
  "base": "USD",
  "rates": {
    "USD": 1,
    "BRL": 5.0,
    "EUR": 0.92,
    "GBP": 0.79,
    "JPY": 150,
    "CNY": 7.2,
    "ARS": 850,
    "MXN": 17,
    "CAD": 1.35,
    "AUD": 1.52,
    "CHF": 0.88
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 📝 URLs de Teste Recomendadas

### E-commerce Brasileiro
- **Mercado Livre**: `https://produto.mercadolivre.com.br/MLB-123456789`
- **Magazine Luiza**: `https://www.magazineluiza.com.br/produto/123456`
- **Americanas**: `https://www.americanas.com.br/produto/123456`
- **Submarino**: `https://www.submarino.com.br/produto/123456`

### E-commerce Internacional
- **Amazon**: `https://www.amazon.com/dp/B08N5WRWNW`
- **eBay**: `https://www.ebay.com/itm/123456789`
- **AliExpress**: `https://www.aliexpress.com/item/123456789.html`

### Nota
Algumas URLs podem não retornar dados completos dependendo das políticas de scraping do site. A API usa Microlink.io que tenta extrair o máximo de informações possível.

## 🔧 Usando Postman ou Insomnia

### Configuração no Postman

1. **Método**: POST
2. **URL**: `http://localhost:3000/api/links`
3. **Headers**:
   - `Content-Type: application/json`
4. **Body** (raw JSON):
```json
{
  "url": "https://www.example.com/product"
}
```

## 🐍 Script Python de Teste

Veja o arquivo `test_api.py` para um script automatizado de testes.

## 📊 Verificar Logs

Os logs da API mostram:
- ✅ Sucessos na extração
- ❌ Erros e suas causas
- ⚠️ Avisos (cache, rate limits, etc.)

## 🎯 Checklist de Testes

- [ ] Health check funciona
- [ ] Extração de produto funciona
- [ ] Validação de URL funciona
- [ ] Produto duplicado não cria duplicata
- [ ] Listagem de produtos funciona
- [ ] Busca por ID funciona
- [ ] Conversão de moeda funciona
- [ ] Rate limiting funciona
- [ ] Cache funciona (segunda requisição mais rápida)
- [ ] Tratamento de erros funciona

## 🐛 Troubleshooting

### Erro: "Erro ao extrair dados da URL"

**Possíveis causas:**
1. URL não acessível ou inválida
2. Site bloqueia scraping
3. Timeout na requisição

**Solução:**
- Verifique se a URL está acessível no navegador
- Tente outra URL
- Verifique os logs do servidor

### Erro: "Timeout ao extrair dados da URL"

**Causa:** Microlink.io demorou mais de 10 segundos

**Solução:**
- Tente novamente
- URL pode estar muito lenta ou bloqueada

### Produto não extrai preço

**Causa:** Preço não está no título ou descrição da página

**Solução:**
- A API tenta extrair, mas pode não encontrar
- O campo `preco` ficará como `"--"` se não encontrar

