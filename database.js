/**
 * Módulo de banco de dados
 * Atualmente usa SQLite, mas pode ser facilmente adaptado para PostgreSQL, MySQL, etc.
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Configuração do banco de dados
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'database.sqlite');
const DB_TYPE = process.env.DB_TYPE || 'sqlite'; // sqlite, postgres, mysql, etc.

let db = null;

/**
 * Inicializa a conexão com o banco de dados
 */
function initDatabase() {
  try {
    if (DB_TYPE === 'sqlite') {
      // Criar diretório se não existir
      const dbDir = path.dirname(DB_PATH);
      if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
      }

      db = new Database(DB_PATH);
      db.pragma('journal_mode = WAL'); // Melhor performance para SQLite

      // Criar tabela de produtos se não existir
      db.exec(`
        CREATE TABLE IF NOT EXISTS produtos (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nome TEXT NOT NULL,
          preco TEXT,
          preco_valor REAL,
          moeda TEXT,
          imagem TEXT,
          url TEXT NOT NULL UNIQUE,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Criar índice para busca mais rápida
      db.exec(`
        CREATE INDEX IF NOT EXISTS idx_url ON produtos(url);
        CREATE INDEX IF NOT EXISTS idx_created_at ON produtos(created_at);
      `);

      console.log('✅ Banco de dados SQLite inicializado com sucesso');
    } else {
      // Aqui você pode adicionar suporte para outros bancos de dados
      // Exemplo: PostgreSQL, MySQL, MongoDB, etc.
      console.log(`⚠️  Tipo de banco ${DB_TYPE} ainda não implementado. Usando SQLite.`);
      return initDatabase(); // Fallback para SQLite
    }
  } catch (error) {
    console.error('❌ Erro ao inicializar banco de dados:', error);
    throw error;
  }
}

/**
 * Insere um novo produto no banco de dados
 */
function insertProduto(produto) {
  try {
    const stmt = db.prepare(`
      INSERT INTO produtos (nome, preco, preco_valor, moeda, imagem, url)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      produto.nome,
      produto.preco,
      produto.preco_valor || null,
      produto.moeda || null,
      produto.imagem || null,
      produto.url
    );

    return {
      id: result.lastInsertRowid,
      ...produto
    };
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      throw new Error('Produto com esta URL já existe');
    }
    throw error;
  }
}

/**
 * Busca todos os produtos
 */
function getAllProdutos() {
  try {
    const stmt = db.prepare('SELECT * FROM produtos ORDER BY created_at DESC');
    return stmt.all();
  } catch (error) {
    console.error('Erro ao buscar produtos:', error);
    throw error;
  }
}

/**
 * Busca um produto por ID
 */
function getProdutoById(id) {
  try {
    const stmt = db.prepare('SELECT * FROM produtos WHERE id = ?');
    return stmt.get(id);
  } catch (error) {
    console.error('Erro ao buscar produto:', error);
    throw error;
  }
}

/**
 * Busca um produto por URL
 */
function getProdutoByUrl(url) {
  try {
    const stmt = db.prepare('SELECT * FROM produtos WHERE url = ?');
    return stmt.get(url);
  } catch (error) {
    console.error('Erro ao buscar produto:', error);
    throw error;
  }
}

/**
 * Atualiza um produto
 */
function updateProduto(id, produto) {
  try {
    const stmt = db.prepare(`
      UPDATE produtos 
      SET nome = ?, preco = ?, preco_valor = ?, moeda = ?, imagem = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    const result = stmt.run(
      produto.nome,
      produto.preco,
      produto.preco_valor || null,
      produto.moeda || null,
      produto.imagem || null,
      id
    );

    if (result.changes === 0) {
      throw new Error('Produto não encontrado');
    }

    return getProdutoById(id);
  } catch (error) {
    console.error('Erro ao atualizar produto:', error);
    throw error;
  }
}

/**
 * Deleta um produto
 */
function deleteProduto(id) {
  try {
    const stmt = db.prepare('DELETE FROM produtos WHERE id = ?');
    const result = stmt.run(id);

    if (result.changes === 0) {
      throw new Error('Produto não encontrado');
    }

    return { success: true };
  } catch (error) {
    console.error('Erro ao deletar produto:', error);
    throw error;
  }
}

/**
 * Fecha a conexão com o banco de dados
 */
function closeDatabase() {
  if (db) {
    db.close();
    console.log('✅ Conexão com banco de dados fechada');
  }
}

// Inicializar banco ao carregar o módulo
if (require.main !== module) {
  initDatabase();
}

module.exports = {
  initDatabase,
  insertProduto,
  getAllProdutos,
  getProdutoById,
  getProdutoByUrl,
  updateProduto,
  deleteProduto,
  closeDatabase
};

