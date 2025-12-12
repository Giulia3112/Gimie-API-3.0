const axios = require('axios');
const { extrairPreco } = require('../priceExtractor');

// Para ambientes serverless, usar array em memória
// Em produção, considere usar um banco de dados externo (PostgreSQL, MongoDB, etc.)
let produtos = [];

// Tentar usar banco de dados se disponível (para ambientes que suportam SQLite)
let db = null;
try {
  // Apenas tenta carregar se não estiver em ambiente serverless restritivo
  if (typeof require !== 'undefined') {
    db = require('../database');
    // Em serverless, o banco pode não estar disponível, então usamos fallback
  }
} catch (error) {
  // Banco de dados não disponível, usar array em memória
  console.warn('Banco de dados não disponível, usando armazenamento em memória');
}

module.exports = async (req, res) => {
  if (req.method === 'POST') {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL é obrigatória' });

    try {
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

      // Tentar usar banco de dados, senão usar array
      if (db) {
        try {
          // Verificar se já existe
          const existente = db.getProdutoByUrl(novoProduto.url);
          if (existente) {
            return res.status(200).json(existente);
          }
          // Inserir no banco
          const produtoSalvo = db.insertProduto(novoProduto);
          return res.status(201).json(produtoSalvo);
        } catch (dbError) {
          console.warn('Erro ao usar banco de dados, usando array:', dbError.message);
          // Fallback para array
        }
      }

      // Fallback: usar array em memória
      novoProduto.id = produtos.length + 1;
      produtos.push(novoProduto);
      return res.status(201).json(novoProduto);
    } catch (err) {
      console.error('Erro ao extrair dados:', err);
      return res.status(500).json({ error: 'Erro ao extrair dados' });
    }

  } else if (req.method === 'GET') {
    try {
      // Tentar usar banco de dados
      if (db) {
        try {
          const produtosDb = db.getAllProdutos();
          return res.status(200).json(produtosDb);
        } catch (dbError) {
          console.warn('Erro ao buscar do banco, usando array:', dbError.message);
        }
      }
      // Fallback: usar array
      return res.status(200).json(produtos);
    } catch (err) {
      return res.status(500).json({ error: 'Erro ao buscar produtos' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
};
