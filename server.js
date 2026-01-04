const express = require('express');
const axios = require('axios');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const NodeCache = require('node-cache');
const db = require('./database');
const { extrairPreco, extrairPrecoDeJS, extrairPrecoDeHTML, extrairPrecoDeURL } = require('./priceExtractor');
const { convertCurrency, convertProductPrice, getCurrentExchangeRates } = require('./currencyConverter');
const { validateUrl, validateProduct, validateId, validateCurrency } = require('./validators');

const app = express();

// ============================================
// MIDDLEWARES DE SEGURANÇA E PERFORMANCE
// ============================================

// Helmet.js para segurança (headers HTTP)
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false
}));

// Compression para reduzir tamanho das respostas
app.use(compression());

// CORS configurado
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ============================================
// RATE LIMITING
// ============================================

// Rate limiter geral (100 requests por 15 minutos)
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100,
  message: {
    error: 'Muitas requisições deste IP, tente novamente em alguns minutos.',
    retryAfter: '15 minutos'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiter para criação de produtos (10 por minuto)
const createProductLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 10,
  message: {
    error: 'Limite de criação de produtos excedido. Tente novamente em 1 minuto.',
    retryAfter: '1 minuto'
  }
});

// Rate limiter para conversão de moedas (30 por minuto)
const currencyLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 30,
  message: {
    error: 'Limite de conversões de moeda excedido. Tente novamente em 1 minuto.',
    retryAfter: '1 minuto'
  }
});

app.use('/api/', generalLimiter);

// ============================================
// CACHE
// ============================================

// Cache para respostas GET (5 minutos)
const cache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

// Middleware de cache para GET requests
const cacheMiddleware = (duration = 300) => {
  return (req, res, next) => {
    if (req.method !== 'GET') {
      return next();
    }

    const key = req.originalUrl || req.url;
    const cachedResponse = cache.get(key);

    if (cachedResponse) {
      return res.json(cachedResponse);
    }

    // Interceptar res.json para cachear
    const originalJson = res.json.bind(res);
    res.json = function (data) {
      cache.set(key, data, duration);
      return originalJson(data);
    };

    next();
  };
};

// ============================================
// MIDDLEWARE DE ERRO GLOBAL
// ============================================

const errorHandler = (err, req, res, next) => {
  console.error('❌ Erro:', err);

  // Erro de validação
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({
      error: 'Dados inválidos',
      message: err.message,
      details: err.errors || err.details
    });
  }

  // Erro de rate limit
  if (err.status === 429) {
    return res.status(429).json({
      error: 'Limite de requisições excedido',
      message: err.message,
      retryAfter: err.retryAfter
    });
  }

  // Erro de API externa
  if (err.response) {
    return res.status(502).json({
      error: 'Erro ao comunicar com serviço externo',
      message: err.response.data?.message || err.message
    });
  }

  // Erro genérico
  res.status(err.status || 500).json({
    error: err.message || 'Erro interno do servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

// ============================================
// INICIALIZAÇÃO
// ============================================

// Inicializar banco de dados
db.initDatabase();

// ============================================
// ROTAS
// ============================================

// Rota raiz
app.get('/', (req, res) => {
  res.json({
    name: 'Gimie API',
    version: '2.0.0',
    status: 'online',
    endpoints: {
      health: '/health',
      products: '/api/links',
      currencies: '/api/moedas',
      convert: '/api/convert',
      exchangeRates: '/api/exchange-rates'
    },
    documentation: 'https://github.com/your-repo/gimie-api#readme'
  });
});

// Health check (sem cache, sem rate limit)
app.get('/health', (req, res) => {
  try {
    const produtos = db.getAllProdutos();
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: 'connected',
      productsCount: produtos.length,
      cache: {
        keys: cache.keys().length,
        hits: cache.getStats().hits,
        misses: cache.getStats().misses
      },
      version: '2.0.0',
      uptime: process.uptime()
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      database: 'disconnected',
      error: error.message
    });
  }
});

// ============================================
// ROTAS DE PRODUTOS
// ============================================

// Listar todos os produtos (com cache)
app.get('/api/links', cacheMiddleware(300), (req, res, next) => {
  try {
    const produtos = db.getAllProdutos();
    res.json({
      count: produtos.length,
      products: produtos
    });
  } catch (error) {
    next(error);
  }
});

// Buscar produto por ID (com cache)
app.get('/api/links/:id', cacheMiddleware(300), (req, res, next) => {
  try {
    const idValidation = validateId(req.params.id);
    if (!idValidation.valid) {
      return res.status(400).json({ error: idValidation.error });
    }

    const produto = db.getProdutoById(idValidation.id);
    
    if (!produto) {
      return res.status(404).json({ 
        error: 'Produto não encontrado',
        id: idValidation.id
      });
    }

    // Verificar se há query param para conversão de moeda
    const targetCurrency = req.query.currency;
    if (targetCurrency) {
      const currencyValidation = validateCurrency(targetCurrency);
      if (!currencyValidation.valid) {
        return res.status(400).json({ error: currencyValidation.error });
      }

      convertProductPrice(produto, targetCurrency.toUpperCase())
        .then(converted => res.json(converted))
        .catch(err => next(err));
    } else {
      res.json(produto);
    }
  } catch (error) {
    next(error);
  }
});

// Criar novo produto (com rate limit e validação)
app.post('/api/links', createProductLimiter, async (req, res, next) => {
  try {
    const { url } = req.body;

    // Validar URL
    const urlValidation = validateUrl(url);
    if (!urlValidation.valid) {
      return res.status(400).json({ 
        error: 'URL inválida',
        details: urlValidation.error
      });
    }

    // Verificar se produto já existe
    const produtoExistente = db.getProdutoByUrl(url);
    if (produtoExistente) {
      // Invalidar cache
      cache.del('/api/links');
      return res.status(200).json(produtoExistente);
    }

    // Extrair preço com extração detalhada desde a primeira tentativa
    // 1. PRIMEIRO: Tentar fetch direto (extração detalhada com meta tags, seletores CSS, JSON-LD)
    let precoInfo = null;
    try {
      precoInfo = await extrairPrecoDeURL(url, { enableDirectFetch: true, timeoutMs: 10000 });
    } catch (error) {
      console.warn('Erro ao fazer fetch direto:', error.message);
    }
    
    // 2. Extrair dados da URL usando microlink (para título, imagem, etc.)
    let response;
    let data = { title: '', description: '', image: { url: '' }, url: url };
    
    try {
      response = await axios.get(`https://api.microlink.io/?url=${encodeURIComponent(url)}`, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Gimie-API/2.0'
        }
      });
      data = response.data.data;
      
      // Se ainda não encontrou preço, tentar extrair do HTML do Microlink
      if (!precoInfo && data.html) {
        // Tentar extrair de HTML (meta tags, seletores CSS, JSON-LD)
        precoInfo = extrairPrecoDeHTML(data.html);
        
        // Se não encontrou em HTML, tentar extrair de código JavaScript
        if (!precoInfo) {
          precoInfo = extrairPrecoDeJS(data.html);
        }
      }
    } catch (error) {
      if (error.code === 'ECONNABORTED') {
        console.warn('Timeout no Microlink, continuando com dados já extraídos');
      } else {
        console.warn('Erro no Microlink:', error.message);
      }
    }
    
    // 3. Como último recurso, tentar extrair de texto normal
    if (!precoInfo) {
      precoInfo = extrairPreco(data.description || data.title || '');
    }
    
    const novoProduto = {
      nome: data.title || 'Sem título',
      preco: precoInfo?.preco || '--',
      preco_valor: precoInfo?.preco_valor || null,
      moeda: precoInfo?.moeda || null,
      imagem: data.image?.url || '',
      url: data.url || url
    };
    
    // Log da fonte do preço (para debug)
    if (precoInfo?.source) {
      console.log(`✅ Preço extraído via: ${precoInfo.source}`);
    }

    // Validar produto antes de salvar
    const productValidation = validateProduct(novoProduto);
    if (!productValidation.valid) {
      return res.status(400).json({
        error: 'Dados do produto inválidos',
        details: productValidation.errors
      });
    }

    // Salvar no banco de dados
    const produtoSalvo = db.insertProduto(novoProduto);
    
    // Invalidar cache
    cache.del('/api/links');
    
    res.status(201).json(produtoSalvo);
  } catch (error) {
    if (error.message.includes('já existe')) {
      return res.status(409).json({ 
        error: 'Produto duplicado',
        message: error.message
      });
    }
    next(error);
  }
});

// Atualizar produto (com validação)
app.put('/api/links/:id', async (req, res, next) => {
  try {
    const idValidation = validateId(req.params.id);
    if (!idValidation.valid) {
      return res.status(400).json({ error: idValidation.error });
    }

    const { nome, preco, imagem, url } = req.body;

    // Validar URL se fornecida
    if (url) {
      const urlValidation = validateUrl(url);
      if (!urlValidation.valid) {
        return res.status(400).json({ 
          error: 'URL inválida',
          details: urlValidation.error
        });
      }
    }

    // Se houver URL, extrair preço novamente com extração detalhada
    let precoInfo = null;
    if (url) {
      // 1. PRIMEIRO: Tentar fetch direto (extração detalhada)
      try {
        precoInfo = await extrairPrecoDeURL(url, { enableDirectFetch: true, timeoutMs: 10000 });
      } catch (error) {
        console.warn('Erro ao fazer fetch direto:', error.message);
      }
      
      // 2. Se não encontrou, tentar Microlink como fallback
      if (!precoInfo) {
        try {
          const response = await axios.get(`https://api.microlink.io/?url=${encodeURIComponent(url)}`, {
            timeout: 10000
          });
          const data = response.data.data;
          
          // Tentar extrair de HTML do Microlink
          if (data.html) {
            precoInfo = extrairPrecoDeHTML(data.html);
            if (!precoInfo) {
              precoInfo = extrairPrecoDeJS(data.html);
            }
          }
          
          // Como último recurso, tentar extrair de texto normal
          if (!precoInfo) {
            precoInfo = extrairPreco(data.description || data.title || '');
          }
        } catch (error) {
          console.warn('Erro ao atualizar preço:', error.message);
        }
      }
    }

    const produtoAtualizado = {
      nome: nome || undefined,
      preco: precoInfo?.preco || preco || undefined,
      preco_valor: precoInfo?.preco_valor || undefined,
      moeda: precoInfo?.moeda || undefined,
      imagem: imagem || undefined
    };

    // Remover campos undefined
    Object.keys(produtoAtualizado).forEach(key => 
      produtoAtualizado[key] === undefined && delete produtoAtualizado[key]
    );

    // Validar produto atualizado
    if (Object.keys(produtoAtualizado).length > 0) {
      const productValidation = validateProduct(produtoAtualizado);
      if (!productValidation.valid) {
        return res.status(400).json({
          error: 'Dados do produto inválidos',
          details: productValidation.errors
        });
      }
    }

    const resultado = db.updateProduto(idValidation.id, produtoAtualizado);
    
    // Invalidar cache
    cache.del('/api/links');
    cache.del(`/api/links/${idValidation.id}`);
    
    res.json(resultado);
  } catch (error) {
    if (error.message.includes('não encontrado')) {
      return res.status(404).json({ 
        error: 'Produto não encontrado',
        message: error.message
      });
    }
    next(error);
  }
});

// Deletar produto
app.delete('/api/links/:id', (req, res, next) => {
  try {
    const idValidation = validateId(req.params.id);
    if (!idValidation.valid) {
      return res.status(400).json({ error: idValidation.error });
    }

    db.deleteProduto(idValidation.id);
    
    // Invalidar cache
    cache.del('/api/links');
    cache.del(`/api/links/${idValidation.id}`);
    
    res.json({ 
      message: 'Produto deletado com sucesso',
      id: idValidation.id
    });
  } catch (error) {
    if (error.message.includes('não encontrado')) {
      return res.status(404).json({ 
        error: 'Produto não encontrado',
        message: error.message
      });
    }
    next(error);
  }
});

// ============================================
// ROTAS DE MOEDAS E CONVERSÃO
// ============================================

// Listar moedas suportadas (com cache)
app.get('/api/moedas', cacheMiddleware(3600), (req, res, next) => {
  try {
    const { getMoedasSuportadas } = require('./priceExtractor');
    const moedas = getMoedasSuportadas();
    res.json({
      count: moedas.length,
      currencies: moedas
    });
  } catch (error) {
    next(error);
  }
});

// Obter taxas de câmbio atuais (com cache e rate limit)
app.get('/api/exchange-rates', currencyLimiter, cacheMiddleware(300), async (req, res, next) => {
  try {
    const rates = await getCurrentExchangeRates();
    res.json({
      base: 'USD',
      rates,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
});

// Converter moeda (com rate limit)
app.post('/api/convert', currencyLimiter, async (req, res, next) => {
  try {
    const { amount, from, to } = req.body;

    // Validações
    if (!amount || isNaN(amount) || amount <= 0) {
      return res.status(400).json({ 
        error: 'Valor inválido',
        message: 'amount deve ser um número positivo'
      });
    }

    const fromValidation = validateCurrency(from);
    if (!fromValidation.valid) {
      return res.status(400).json({ error: fromValidation.error });
    }

    const toValidation = validateCurrency(to);
    if (!toValidation.valid) {
      return res.status(400).json({ error: toValidation.error });
    }

    const conversion = await convertCurrency(
      parseFloat(amount),
      from.toUpperCase(),
      to.toUpperCase()
    );

    res.json(conversion);
  } catch (error) {
    next(error);
  }
});

// ============================================
// MIDDLEWARE DE ERRO (deve ser o último)
// ============================================

app.use(errorHandler);

// ============================================
// GRACEFUL SHUTDOWN
// ============================================

process.on('SIGINT', () => {
  console.log('\n🛑 Encerrando servidor...');
  cache.close();
  db.closeDatabase();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Encerrando servidor...');
  cache.close();
  db.closeDatabase();
  process.exit(0);
});

// ============================================
// INICIAR SERVIDOR
// ============================================

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`📊 Banco de dados: SQLite`);
  console.log(`💱 Moedas suportadas: BRL, USD, EUR, GBP, JPY, CNY, ARS, MXN, CAD, AUD, CHF`);
  console.log(`🔒 Segurança: Helmet.js ativado`);
  console.log(`⚡ Performance: Compression e Cache ativados`);
  console.log(`🛡️  Rate Limiting: Ativado`);
  console.log(`💱 Conversão de moedas: Ativada`);
});
