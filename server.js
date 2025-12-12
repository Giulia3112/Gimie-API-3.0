const express = require('express');
const axios = require('axios');
const cors = require('cors');
const db = require('./database');
const { extrairPreco } = require('./priceExtractor');

const app = express();
app.use(express.json());
app.use(cors());

// Inicializar banco de dados
db.initDatabase();

// Rota para adicionar link
app.post('/api/links', async (req, res) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ error: 'URL é obrigatória' });
  }

  try {
    // Verificar se produto já existe
    const produtoExistente = db.getProdutoByUrl(url);
    if (produtoExistente) {
      return res.status(200).json(produtoExistente);
    }

    // Extrair dados da URL usando microlink
    const response = await axios.get(`https://api.microlink.io/?url=${encodeURIComponent(url)}`);
    const data = response.data.data;

    // Extrair preço com suporte a múltiplas moedas
    const precoInfo = extrairPreco(data.description || data.title || '');
    
    const novoProduto = {
      nome: data.title || 'Sem título',
      preco: precoInfo?.preco || '--',
      preco_valor: precoInfo?.preco_valor || null,
      moeda: precoInfo?.moeda || null,
      imagem: data.image?.url || '',
      url: data.url || url
    };

    // Salvar no banco de dados
    const produtoSalvo = db.insertProduto(novoProduto);
    res.status(201).json(produtoSalvo);
  } catch (error) {
    console.error('Erro ao processar link:', error.message);
    
    if (error.message.includes('já existe')) {
      return res.status(409).json({ error: error.message });
    }
    
    res.status(500).json({ error: 'Erro ao extrair dados da URL' });
  }
});

// Rota para listar links
app.get('/api/links', (req, res) => {
  try {
    const produtos = db.getAllProdutos();
    res.json(produtos);
  } catch (error) {
    console.error('Erro ao buscar produtos:', error);
    res.status(500).json({ error: 'Erro ao buscar produtos' });
  }
});

// Rota para buscar produto por ID
app.get('/api/links/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const produto = db.getProdutoById(id);
    
    if (!produto) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    
    res.json(produto);
  } catch (error) {
    console.error('Erro ao buscar produto:', error);
    res.status(500).json({ error: 'Erro ao buscar produto' });
  }
});

// Rota para atualizar produto
app.put('/api/links/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { nome, preco, imagem, url } = req.body;

    // Se houver URL, extrair preço novamente
    let precoInfo = null;
    if (url) {
      try {
        const response = await axios.get(`https://api.microlink.io/?url=${encodeURIComponent(url)}`);
        const data = response.data.data;
        precoInfo = extrairPreco(data.description || data.title || '');
      } catch (error) {
        console.warn('Erro ao atualizar preço:', error.message);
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

    const resultado = db.updateProduto(id, produtoAtualizado);
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao atualizar produto:', error);
    if (error.message.includes('não encontrado')) {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: 'Erro ao atualizar produto' });
  }
});

// Rota para deletar produto
app.delete('/api/links/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    db.deleteProduto(id);
    res.json({ message: 'Produto deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar produto:', error);
    if (error.message.includes('não encontrado')) {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: 'Erro ao deletar produto' });
  }
});

// Rota para listar moedas suportadas
app.get('/api/moedas', (req, res) => {
  try {
    const { getMoedasSuportadas } = require('./priceExtractor');
    const moedas = getMoedasSuportadas();
    res.json(moedas);
  } catch (error) {
    console.error('Erro ao buscar moedas:', error);
    res.status(500).json({ error: 'Erro ao buscar moedas' });
  }
});

// Health check endpoint (para monitoramento)
app.get('/health', (req, res) => {
  try {
    // Verificar se banco de dados está acessível
    const produtos = db.getAllProdutos();
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: 'connected',
      productsCount: produtos.length,
      version: '2.0.0'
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

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Encerrando servidor...');
  db.closeDatabase();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Encerrando servidor...');
  db.closeDatabase();
  process.exit(0);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`📊 Banco de dados: SQLite`);
  console.log(`💱 Moedas suportadas: BRL, USD, EUR, GBP, JPY, CNY, ARS, MXN, CAD, AUD, CHF`);
});
