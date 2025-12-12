# Changelog - API Gimie v2.0.0

## 🎉 Melhorias Implementadas

### ✅ Suporte a Banco de Dados
- **SQLite** implementado como banco de dados padrão
- Estrutura preparada para migração futura para PostgreSQL, MySQL, MongoDB, etc.
- Persistência de dados entre reinicializações do servidor
- Índices para otimização de buscas
- Campos adicionais: `preco_valor`, `moeda`, `created_at`, `updated_at`

### ✅ Suporte a Múltiplas Moedas
A API agora reconhece e processa as seguintes moedas:

- **BRL** - Real Brasileiro (R$)
- **USD** - Dólar Americano ($, US$)
- **EUR** - Euro (€)
- **GBP** - Libra Esterlina (£)
- **JPY** - Iene Japonês (¥)
- **CNY** - Yuan Chinês (CN¥)
- **ARS** - Peso Argentino (AR$)
- **MXN** - Peso Mexicano (MX$)
- **CAD** - Dólar Canadense (CA$, C$)
- **AUD** - Dólar Australiano (A$)
- **CHF** - Franco Suíço

### 📊 Novos Endpoints

- `GET /api/links/:id` - Buscar produto por ID
- `PUT /api/links/:id` - Atualizar produto
- `DELETE /api/links/:id` - Deletar produto
- `GET /api/moedas` - Listar moedas suportadas

### 🔧 Melhorias Técnicas

- Extração de preços melhorada com suporte a múltiplos formatos
- Normalização de valores numéricos
- Formatação de preços baseada na moeda
- Validação de URLs duplicadas
- Tratamento de erros aprimorado
- Graceful shutdown do banco de dados

## 📦 Dependências Adicionadas

- `better-sqlite3` - Banco de dados SQLite de alto desempenho

## 🚀 Como Usar

### Instalação

```bash
npm install
```

### Executar

```bash
npm start
```

### Variáveis de Ambiente (Opcional)

```bash
# Caminho do banco de dados (padrão: ./database.sqlite)
DB_PATH=./data/gimie.db

# Tipo de banco (padrão: sqlite)
DB_TYPE=sqlite

# Porta do servidor (padrão: 3000)
PORT=3000
```

## 📝 Exemplos de Uso

### Adicionar Produto

```bash
curl -X POST http://localhost:3000/api/links \
  -H "Content-Type: application/json" \
  -d '{"url": "https://exemplo.com/produto"}'
```

### Listar Produtos

```bash
curl http://localhost:3000/api/links
```

### Buscar Moedas Suportadas

```bash
curl http://localhost:3000/api/moedas
```

## 🔄 Migração de Dados

Se você tinha dados na versão anterior (array em memória), eles não serão migrados automaticamente. Para migrar:

1. Exporte os dados antigos (se possível)
2. Use a API para re-inserir os produtos
3. Ou crie um script de migração personalizado

## 🔮 Próximos Passos (Futuro)

- Suporte a PostgreSQL/MySQL
- API de conversão de moedas
- Cache de preços
- Histórico de preços
- Webhooks para mudanças de preço
- Autenticação e autorização

