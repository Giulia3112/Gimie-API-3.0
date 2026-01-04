# Gimie API

API Node.js completa para extração de dados de produtos a partir de URLs, com suporte a múltiplas moedas, conversão em tempo real, banco de dados SQLite e recursos avançados de segurança e performance.

## ✨ Funcionalidades

### ✅ Implementadas

- ✅ **Product URL Scraping**: Extração automática de metadados de produtos a partir de URLs de e-commerce
- ✅ **Multi-Currency Support**: Detecção e suporte a 11+ moedas (BRL, USD, EUR, GBP, JPY, CNY, ARS, MXN, CAD, AUD, CHF)
- ✅ **Currency Conversion**: Conversão de moedas em tempo real com taxas de câmbio atualizadas
- ✅ **Persistent Storage**: Banco de dados SQLite para persistência de dados
- ✅ **RESTful API**: Operações CRUD completas para produtos
- ✅ **Input Validation**: Validação abrangente de URLs e dados de produtos
- ✅ **Error Handling**: Tratamento robusto de erros com mensagens detalhadas
- ✅ **Rate Limiting**: Proteção contra abuso com limites configuráveis
- ✅ **Security**: Helmet.js para headers de segurança HTTP
- ✅ **Performance**: Compression e caching para otimização
- ✅ **Health Checks**: Endpoints de monitoramento
- ✅ **Documentation**: Documentação completa da API

## 📦 Instalação

```bash
npm install
```

## 🏃 Executar

```bash
npm start
```

O servidor estará disponível em `http://localhost:3000` (ou na porta definida pela variável de ambiente `PORT`).

## 📡 Endpoints da API

### 🏠 Rota Raiz

**GET `/`**
Informações sobre a API e endpoints disponíveis.

**Response:**
```json
{
  "name": "Gimie API",
  "version": "2.0.0",
  "status": "online",
  "endpoints": {
    "health": "/health",
    "products": "/api/links",
    "currencies": "/api/moedas",
    "convert": "/api/convert",
    "exchangeRates": "/api/exchange-rates"
  }
}
```

### 🏥 Health Check

**GET `/health`**
Verifica o status do servidor e banco de dados.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "database": "connected",
  "productsCount": 10,
  "cache": {
    "keys": 5,
    "hits": 150,
    "misses": 20
  },
  "version": "2.0.0",
  "uptime": 3600
}
```

### 📦 Produtos

#### Listar Produtos

**GET `/api/links`**
Lista todos os produtos cadastrados (com cache de 5 minutos).

**Response:**
```json
{
  "count": 10,
  "products": [
    {
      "id": 1,
      "nome": "Produto Exemplo",
      "preco": "R$ 99,90",
      "preco_valor": 99.90,
      "moeda": "BRL",
      "imagem": "https://example.com/image.jpg",
      "url": "https://example.com/product",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

#### Buscar Produto por ID

**GET `/api/links/:id`**
Busca um produto específico por ID.

**Query Parameters:**
- `currency` (opcional): Código da moeda para conversão (ex: `?currency=USD`)

**Response:**
```json
{
  "id": 1,
  "nome": "Produto Exemplo",
  "preco": "R$ 99,90",
  "preco_valor": 99.90,
  "moeda": "BRL",
  "imagem": "https://example.com/image.jpg",
  "url": "https://example.com/product",
  "created_at": "2024-01-01T00:00:00.000Z",
  "updated_at": "2024-01-01T00:00:00.000Z"
}
```

**Com conversão de moeda:**
```json
{
  "id": 1,
  "nome": "Produto Exemplo",
  "preco_original": "R$ 99,90",
  "preco_original_valor": 99.90,
  "preco_original_moeda": "BRL",
  "preco": "$ 19.98",
  "preco_valor": 19.98,
  "moeda": "USD",
  "exchange_rate": 0.2004,
  "conversion_timestamp": "2024-01-01T00:00:00.000Z",
  "imagem": "https://example.com/image.jpg",
  "url": "https://example.com/product"
}
```

#### Criar Produto

**POST `/api/links`**
Adiciona um novo produto a partir de uma URL (rate limit: 10 por minuto).

**Request:**
```json
{
  "url": "https://example.com/product"
}
```

**Response:**
```json
{
  "id": 1,
  "nome": "Produto Exemplo",
  "preco": "R$ 99,90",
  "preco_valor": 99.90,
  "moeda": "BRL",
  "imagem": "https://example.com/image.jpg",
  "url": "https://example.com/product",
  "created_at": "2024-01-01T00:00:00.000Z",
  "updated_at": "2024-01-01T00:00:00.000Z"
}
```

#### Atualizar Produto

**PUT `/api/links/:id`**
Atualiza um produto existente.

**Request:**
```json
{
  "nome": "Novo Nome",
  "preco": "R$ 149,90",
  "imagem": "https://example.com/new-image.jpg"
}
```

**Response:**
```json
{
  "id": 1,
  "nome": "Novo Nome",
  "preco": "R$ 149,90",
  "preco_valor": 149.90,
  "moeda": "BRL",
  "imagem": "https://example.com/new-image.jpg",
  "url": "https://example.com/product",
  "updated_at": "2024-01-01T01:00:00.000Z"
}
```

#### Deletar Produto

**DELETE `/api/links/:id`**
Remove um produto.

**Response:**
```json
{
  "message": "Produto deletado com sucesso",
  "id": 1
}
```

### 💱 Moedas e Conversão

#### Listar Moedas Suportadas

**GET `/api/moedas`**
Lista todas as moedas suportadas (com cache de 1 hora).

**Response:**
```json
{
  "count": 11,
  "currencies": [
    {
      "codigo": "BRL",
      "nome": "Real Brasileiro",
      "simbolo": "R$"
    },
    {
      "codigo": "USD",
      "nome": "Dólar Americano",
      "simbolo": "$"
    }
  ]
}
```

#### Obter Taxas de Câmbio

**GET `/api/exchange-rates`**
Obtém taxas de câmbio atuais (rate limit: 30 por minuto, cache: 5 minutos).

**Response:**
```json
{
  "base": "USD",
  "rates": {
    "USD": 1,
    "BRL": 5.0,
    "EUR": 0.92,
    "GBP": 0.79
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

#### Converter Moeda

**POST `/api/convert`**
Converte um valor de uma moeda para outra (rate limit: 30 por minuto).

**Request:**
```json
{
  "amount": 100,
  "from": "BRL",
  "to": "USD"
}
```

**Response:**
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

## 🔒 Segurança

### Rate Limiting

- **Geral**: 100 requisições por 15 minutos por IP
- **Criação de produtos**: 10 requisições por minuto por IP
- **Conversão de moedas**: 30 requisições por minuto por IP

### Headers de Segurança

A API usa Helmet.js para adicionar headers de segurança HTTP:
- Content-Security-Policy
- X-DNS-Prefetch-Control
- X-Frame-Options
- X-Content-Type-Options
- Referrer-Policy
- Permissions-Policy

## ⚡ Performance

### Compression
Todas as respostas são comprimidas usando gzip para reduzir o tamanho dos dados transferidos.

### Caching
- **Lista de produtos**: Cache de 5 minutos
- **Produto individual**: Cache de 5 minutos
- **Moedas suportadas**: Cache de 1 hora
- **Taxas de câmbio**: Cache de 5 minutos

## ✅ Validação

A API valida:
- URLs (formato, protocolo, domínio)
- Dados de produtos (nome, preço, moeda, imagem)
- IDs numéricos
- Códigos de moeda
- Limites de tamanho de campos

## 🗄️ Banco de Dados

A API usa SQLite por padrão. O arquivo do banco (`database.sqlite`) é criado automaticamente na primeira execução.

### Estrutura da Tabela

```sql
CREATE TABLE produtos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  preco TEXT,
  preco_valor REAL,
  moeda TEXT,
  imagem TEXT,
  url TEXT NOT NULL UNIQUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 🌍 Variáveis de Ambiente

- `PORT`: Porta do servidor (padrão: 3000)
- `DB_PATH`: Caminho do arquivo SQLite (padrão: `./database.sqlite`)
- `DB_TYPE`: Tipo de banco de dados (padrão: `sqlite`)
- `NODE_ENV`: Ambiente de execução (`development` ou `production`)
- `CORS_ORIGIN`: Origem permitida para CORS (padrão: `*`)

## 📚 Dependências

### Principais
- `express`: Framework web
- `cors`: Middleware CORS
- `axios`: Cliente HTTP
- `better-sqlite3`: Driver SQLite

### Segurança e Performance
- `helmet`: Headers de segurança HTTP
- `express-rate-limit`: Rate limiting
- `compression`: Compressão de respostas
- `node-cache`: Sistema de cache em memória
- `validator`: Validação de dados

## 🚢 Deploy

A API está configurada para deploy no Railway. Veja os arquivos:
- `Procfile`: Configuração do processo
- `railway.json`: Configuração do Railway

Para deploy em outras plataformas, ajuste conforme necessário.

## 📊 Códigos de Status HTTP

- `200`: Sucesso
- `201`: Criado com sucesso
- `400`: Dados inválidos
- `404`: Recurso não encontrado
- `409`: Conflito (produto duplicado)
- `429`: Limite de requisições excedido
- `500`: Erro interno do servidor
- `502`: Erro ao comunicar com serviço externo
- `503`: Serviço indisponível
- `504`: Timeout

## 🧪 Exemplos de Uso

### Criar um produto
```bash
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.amazon.com/dp/B08N5WRWNW"}'
```

### Listar produtos
```bash
curl http://localhost:3000/api/links
```

### Buscar produto com conversão
```bash
curl "http://localhost:3000/api/links/1?currency=USD"
```

### Converter moeda
```bash
curl -X POST http://localhost:3000/api/convert \
  -H "Content-Type: application/json" \
  -d '{"amount": 100, "from": "BRL", "to": "USD"}'
```

## 📝 Licença

ISC

## 🔗 Links Úteis

- [Documentação da API](https://github.com/your-repo/gimie-api)
- [Health Check](http://localhost:3000/health)
- [Moedas Suportadas](http://localhost:3000/api/moedas)
