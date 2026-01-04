const axios = require('axios');
const { extrairPreco, extrairPrecoDeJS, extrairPrecoDeHTML, extrairPrecoDeURL } = require('../priceExtractor');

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
        response = await axios.get(`https://api.microlink.io/?url=${encodeURIComponent(url)}`);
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
        console.warn('Erro no Microlink:', error.message);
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
