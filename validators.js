/**
 * Módulo de validação de dados
 */

const validator = require('validator');

/**
 * Valida se uma URL é válida
 * @param {string} url - URL a ser validada
 * @returns {Object} - { valid: boolean, error?: string }
 */
function validateUrl(url) {
  if (!url || typeof url !== 'string') {
    return { valid: false, error: 'URL é obrigatória e deve ser uma string' };
  }

  const trimmedUrl = url.trim();

  if (trimmedUrl.length === 0) {
    return { valid: false, error: 'URL não pode estar vazia' };
  }

  if (trimmedUrl.length > 2048) {
    return { valid: false, error: 'URL muito longa (máximo 2048 caracteres)' };
  }

  // Validar formato de URL
  if (!validator.isURL(trimmedUrl, {
    protocols: ['http', 'https'],
    require_protocol: true,
    require_valid_protocol: true
  })) {
    return { valid: false, error: 'URL inválida. Deve começar com http:// ou https://' };
  }

  // Validar domínio
  try {
    const urlObj = new URL(trimmedUrl);
    if (!urlObj.hostname || urlObj.hostname.length === 0) {
      return { valid: false, error: 'URL deve conter um domínio válido' };
    }

    // Bloquear localhost e IPs privados em produção (opcional)
    if (process.env.NODE_ENV === 'production') {
      if (urlObj.hostname === 'localhost' || urlObj.hostname === '127.0.0.1') {
        return { valid: false, error: 'URLs locais não são permitidas em produção' };
      }
    }
  } catch (error) {
    return { valid: false, error: 'URL malformada' };
  }

  return { valid: true };
}

/**
 * Valida dados de produto
 * @param {Object} produto - Dados do produto
 * @returns {Object} - { valid: boolean, errors?: string[] }
 */
function validateProduct(produto) {
  const errors = [];

  if (!produto || typeof produto !== 'object') {
    return { valid: false, errors: ['Dados do produto inválidos'] };
  }

  // Validar nome
  if (produto.nome !== undefined) {
    if (typeof produto.nome !== 'string') {
      errors.push('Nome deve ser uma string');
    } else if (produto.nome.trim().length === 0) {
      errors.push('Nome não pode estar vazio');
    } else if (produto.nome.length > 500) {
      errors.push('Nome muito longo (máximo 500 caracteres)');
    }
  }

  // Validar preço
  if (produto.preco !== undefined && produto.preco !== null) {
    if (typeof produto.preco !== 'string') {
      errors.push('Preço deve ser uma string');
    } else if (produto.preco.length > 50) {
      errors.push('Preço muito longo (máximo 50 caracteres)');
    }
  }

  // Validar preço_valor
  if (produto.preco_valor !== undefined && produto.preco_valor !== null) {
    if (typeof produto.preco_valor !== 'number' || isNaN(produto.preco_valor)) {
      errors.push('preco_valor deve ser um número válido');
    } else if (produto.preco_valor < 0) {
      errors.push('preco_valor não pode ser negativo');
    }
  }

  // Validar moeda
  if (produto.moeda !== undefined && produto.moeda !== null) {
    if (typeof produto.moeda !== 'string') {
      errors.push('Moeda deve ser uma string');
    } else {
      const { getMoedasSuportadas } = require('./priceExtractor');
      const moedas = getMoedasSuportadas();
      const moedasCodigos = moedas.map(m => m.codigo);
      
      if (!moedasCodigos.includes(produto.moeda.toUpperCase())) {
        errors.push(`Moeda não suportada: ${produto.moeda}. Moedas suportadas: ${moedasCodigos.join(', ')}`);
      }
    }
  }

  // Validar imagem
  if (produto.imagem !== undefined && produto.imagem !== null) {
    if (typeof produto.imagem !== 'string') {
      errors.push('Imagem deve ser uma string (URL)');
    } else if (produto.imagem.length > 0) {
      const urlValidation = validateUrl(produto.imagem);
      if (!urlValidation.valid) {
        errors.push(`URL da imagem inválida: ${urlValidation.error}`);
      }
    }
  }

  // Validar URL
  if (produto.url !== undefined && produto.url !== null) {
    const urlValidation = validateUrl(produto.url);
    if (!urlValidation.valid) {
      errors.push(`URL do produto inválida: ${urlValidation.error}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors: errors.length > 0 ? errors : undefined
  };
}

/**
 * Valida ID numérico
 * @param {any} id - ID a ser validado
 * @returns {Object} - { valid: boolean, id?: number, error?: string }
 */
function validateId(id) {
  if (id === undefined || id === null) {
    return { valid: false, error: 'ID é obrigatório' };
  }

  const parsedId = parseInt(id, 10);

  if (isNaN(parsedId)) {
    return { valid: false, error: 'ID deve ser um número válido' };
  }

  if (parsedId <= 0) {
    return { valid: false, error: 'ID deve ser um número positivo' };
  }

  if (parsedId > Number.MAX_SAFE_INTEGER) {
    return { valid: false, error: 'ID muito grande' };
  }

  return { valid: true, id: parsedId };
}

/**
 * Valida código de moeda
 * @param {string} currency - Código da moeda
 * @returns {Object} - { valid: boolean, error?: string }
 */
function validateCurrency(currency) {
  if (!currency || typeof currency !== 'string') {
    return { valid: false, error: 'Código de moeda é obrigatório' };
  }

  const { getMoedasSuportadas } = require('./priceExtractor');
  const moedas = getMoedasSuportadas();
  const moedasCodigos = moedas.map(m => m.codigo);

  if (!moedasCodigos.includes(currency.toUpperCase())) {
    return {
      valid: false,
      error: `Moeda não suportada: ${currency}. Moedas suportadas: ${moedasCodigos.join(', ')}`
    };
  }

  return { valid: true };
}

module.exports = {
  validateUrl,
  validateProduct,
  validateId,
  validateCurrency
};

