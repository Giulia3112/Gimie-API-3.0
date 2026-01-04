/**
 * Módulo de conversão de moedas em tempo real
 * Usa API pública para obter taxas de câmbio
 */

const axios = require('axios');

// Cache de taxas de câmbio (atualizado a cada hora)
let exchangeRatesCache = {};
let cacheTimestamp = 0;
const CACHE_DURATION = 60 * 60 * 1000; // 1 hora em milissegundos

/**
 * Obtém taxas de câmbio atualizadas
 * Usa exchangerate-api.com (gratuita, sem API key necessária)
 */
async function getExchangeRates() {
  const now = Date.now();
  
  // Se o cache ainda é válido, retornar cache
  if (exchangeRatesCache && (now - cacheTimestamp) < CACHE_DURATION) {
    return exchangeRatesCache;
  }

  try {
    // API gratuita sem necessidade de chave
    const response = await axios.get('https://api.exchangerate-api.com/v4/latest/USD', {
      timeout: 5000
    });

    if (response.data && response.data.rates) {
      // Converter para base USD e adicionar USD = 1
      const rates = { USD: 1, ...response.data.rates };
      
      // Garantir que temos as moedas principais
      const supportedCurrencies = ['BRL', 'USD', 'EUR', 'GBP', 'JPY', 'CNY', 'ARS', 'MXN', 'CAD', 'AUD', 'CHF'];
      const filteredRates = {};
      
      supportedCurrencies.forEach(currency => {
        if (rates[currency]) {
          filteredRates[currency] = rates[currency];
        }
      });

      exchangeRatesCache = filteredRates;
      cacheTimestamp = now;
      
      console.log('✅ Taxas de câmbio atualizadas');
      return exchangeRatesCache;
    }
  } catch (error) {
    console.warn('⚠️  Erro ao buscar taxas de câmbio:', error.message);
    
    // Se houver cache antigo, usar ele
    if (Object.keys(exchangeRatesCache).length > 0) {
      console.log('📦 Usando cache de taxas de câmbio');
      return exchangeRatesCache;
    }
    
    // Fallback: taxas aproximadas (última atualização conhecida)
    return getFallbackRates();
  }
}

/**
 * Taxas de câmbio de fallback (usadas se API falhar)
 */
function getFallbackRates() {
  return {
    USD: 1,
    BRL: 5.0,
    EUR: 0.92,
    GBP: 0.79,
    JPY: 150,
    CNY: 7.2,
    ARS: 850,
    MXN: 17,
    CAD: 1.35,
    AUD: 1.52,
    CHF: 0.88
  };
}

/**
 * Converte um valor de uma moeda para outra
 * @param {number} amount - Valor a ser convertido
 * @param {string} fromCurrency - Moeda de origem (código ISO)
 * @param {string} toCurrency - Moeda de destino (código ISO)
 * @returns {Promise<Object>} - Objeto com valor convertido e taxa usada
 */
async function convertCurrency(amount, fromCurrency, toCurrency) {
  if (!amount || isNaN(amount)) {
    throw new Error('Valor inválido para conversão');
  }

  if (fromCurrency === toCurrency) {
    return {
      originalAmount: amount,
      convertedAmount: amount,
      fromCurrency,
      toCurrency,
      exchangeRate: 1,
      timestamp: new Date().toISOString()
    };
  }

  const rates = await getExchangeRates();

  if (!rates[fromCurrency] || !rates[toCurrency]) {
    throw new Error(`Moeda não suportada: ${fromCurrency} ou ${toCurrency}`);
  }

  // Converter para USD primeiro (base), depois para moeda destino
  const amountInUSD = amount / rates[fromCurrency];
  const convertedAmount = amountInUSD * rates[toCurrency];
  const exchangeRate = rates[toCurrency] / rates[fromCurrency];

  return {
    originalAmount: amount,
    convertedAmount: parseFloat(convertedAmount.toFixed(2)),
    fromCurrency,
    toCurrency,
    exchangeRate: parseFloat(exchangeRate.toFixed(6)),
    timestamp: new Date().toISOString()
  };
}

/**
 * Converte preço de um produto para outra moeda
 * @param {Object} produto - Objeto do produto com preco_valor e moeda
 * @param {string} targetCurrency - Moeda de destino
 * @returns {Promise<Object>} - Produto com preço convertido
 */
async function convertProductPrice(produto, targetCurrency) {
  if (!produto.preco_valor || !produto.moeda) {
    throw new Error('Produto não possui preço válido para conversão');
  }

  const conversion = await convertCurrency(
    produto.preco_valor,
    produto.moeda,
    targetCurrency
  );

  return {
    ...produto,
    preco_original: produto.preco,
    preco_original_valor: produto.preco_valor,
    preco_original_moeda: produto.moeda,
    preco: formatConvertedPrice(conversion.convertedAmount, targetCurrency),
    preco_valor: conversion.convertedAmount,
    moeda: targetCurrency,
    exchange_rate: conversion.exchangeRate,
    conversion_timestamp: conversion.timestamp
  };
}

/**
 * Formata preço convertido
 */
function formatConvertedPrice(amount, currency) {
  const { formatarPreco } = require('./priceExtractor');
  const { getMoedasSuportadas } = require('./priceExtractor');
  
  const moedas = getMoedasSuportadas();
  const moedaInfo = moedas.find(m => m.codigo === currency) || {
    codigo: currency,
    nome: currency,
    simbolo: currency
  };

  return formatarPreco(amount, moedaInfo);
}

/**
 * Obtém taxas de câmbio atuais (endpoint público)
 */
async function getCurrentExchangeRates() {
  return await getExchangeRates();
}

module.exports = {
  convertCurrency,
  convertProductPrice,
  getCurrentExchangeRates,
  getExchangeRates
};

