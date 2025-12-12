/**
 * Módulo de extração e normalização de preços
 * Suporta múltiplas moedas e formatos
 */

/**
 * Mapeamento de símbolos e códigos de moedas
 */
const MOEDAS = {
  // Real Brasileiro
  'R$': { codigo: 'BRL', nome: 'Real Brasileiro', simbolo: 'R$' },
  'BRL': { codigo: 'BRL', nome: 'Real Brasileiro', simbolo: 'R$' },
  'reais': { codigo: 'BRL', nome: 'Real Brasileiro', simbolo: 'R$' },
  
  // Dólar Americano
  '$': { codigo: 'USD', nome: 'Dólar Americano', simbolo: '$' },
  'USD': { codigo: 'USD', nome: 'Dólar Americano', simbolo: '$' },
  'US$': { codigo: 'USD', nome: 'Dólar Americano', simbolo: '$' },
  'dollar': { codigo: 'USD', nome: 'Dólar Americano', simbolo: '$' },
  'dollars': { codigo: 'USD', nome: 'Dólar Americano', simbolo: '$' },
  
  // Euro
  '€': { codigo: 'EUR', nome: 'Euro', simbolo: '€' },
  'EUR': { codigo: 'EUR', nome: 'Euro', simbolo: '€' },
  'euro': { codigo: 'EUR', nome: 'Euro', simbolo: '€' },
  'euros': { codigo: 'EUR', nome: 'Euro', simbolo: '€' },
  
  // Libra Esterlina
  '£': { codigo: 'GBP', nome: 'Libra Esterlina', simbolo: '£' },
  'GBP': { codigo: 'GBP', nome: 'Libra Esterlina', simbolo: '£' },
  'pound': { codigo: 'GBP', nome: 'Libra Esterlina', simbolo: '£' },
  'pounds': { codigo: 'GBP', nome: 'Libra Esterlina', simbolo: '£' },
  
  // Iene Japonês
  '¥': { codigo: 'JPY', nome: 'Iene Japonês', simbolo: '¥' },
  'JPY': { codigo: 'JPY', nome: 'Iene Japonês', simbolo: '¥' },
  'yen': { codigo: 'JPY', nome: 'Iene Japonês', simbolo: '¥' },
  
  // Yuan Chinês
  'CN¥': { codigo: 'CNY', nome: 'Yuan Chinês', simbolo: 'CN¥' },
  'CNY': { codigo: 'CNY', nome: 'Yuan Chinês', simbolo: 'CN¥' },
  'yuan': { codigo: 'CNY', nome: 'Yuan Chinês', simbolo: 'CN¥' },
  
  // Peso Argentino
  'AR$': { codigo: 'ARS', nome: 'Peso Argentino', simbolo: 'AR$' },
  'ARS': { codigo: 'ARS', nome: 'Peso Argentino', simbolo: 'AR$' },
  
  // Peso Mexicano
  'MX$': { codigo: 'MXN', nome: 'Peso Mexicano', simbolo: 'MX$' },
  'MXN': { codigo: 'MXN', nome: 'Peso Mexicano', simbolo: 'MX$' },
  
  // Dólar Canadense
  'CA$': { codigo: 'CAD', nome: 'Dólar Canadense', simbolo: 'CA$' },
  'CAD': { codigo: 'CAD', nome: 'Dólar Canadense', simbolo: 'CA$' },
  'C$': { codigo: 'CAD', nome: 'Dólar Canadense', simbolo: 'CA$' },
  
  // Dólar Australiano
  'A$': { codigo: 'AUD', nome: 'Dólar Australiano', simbolo: 'A$' },
  'AUD': { codigo: 'AUD', nome: 'Dólar Australiano', simbolo: 'A$' },
  
  // Franco Suíço
  'CHF': { codigo: 'CHF', nome: 'Franco Suíço', simbolo: 'CHF' },
  'fr': { codigo: 'CHF', nome: 'Franco Suíço', simbolo: 'CHF' },
};

/**
 * Padrões de regex para diferentes formatos de preço
 */
const PRICE_PATTERNS = [
  // Formato: R$ 1.234,56 ou R$ 1234,56
  { 
    regex: /(R\$|BRL)\s*(\d{1,3}(?:\.\d{3})*(?:,\d{2})?|\d+,\d{2})/i,
    moeda: 'BRL',
    separadorDecimal: ',',
    separadorMilhar: '.'
  },
  // Formato: $1,234.56 ou $ 1234.56
  { 
    regex: /(\$|USD|US\$)\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?|\d+\.\d{2})/i,
    moeda: 'USD',
    separadorDecimal: '.',
    separadorMilhar: ','
  },
  // Formato: €1.234,56 ou € 1234,56
  { 
    regex: /(€|EUR)\s*(\d{1,3}(?:\.\d{3})*(?:,\d{2})?|\d+,\d{2})/i,
    moeda: 'EUR',
    separadorDecimal: ',',
    separadorMilhar: '.'
  },
  // Formato: £1,234.56 ou £ 1234.56
  { 
    regex: /(£|GBP)\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?|\d+\.\d{2})/i,
    moeda: 'GBP',
    separadorDecimal: '.',
    separadorMilhar: ','
  },
  // Formato: ¥1,234 ou ¥ 1234
  { 
    regex: /(¥|JPY)\s*(\d{1,3}(?:,\d{3})*|\d+)/i,
    moeda: 'JPY',
    separadorDecimal: '',
    separadorMilhar: ','
  },
  // Formato genérico: número com símbolo de moeda
  { 
    regex: /([A-Z]{3}|[€$£¥]|R\$|US\$|AR\$|MX\$|CA\$|A\$|CN¥)\s*(\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{2})?|\d+[.,]?\d*)/i,
    moeda: null, // Será detectado dinamicamente
    separadorDecimal: null,
    separadorMilhar: null
  },
];

/**
 * Extrai preço de um texto, suportando múltiplas moedas
 * @param {string} texto - Texto onde buscar o preço
 * @returns {Object|null} - Objeto com preco, preco_valor, moeda ou null se não encontrar
 */
function extrairPreco(texto) {
  if (!texto || typeof texto !== 'string') {
    return null;
  }

  // Tentar cada padrão
  for (const pattern of PRICE_PATTERNS) {
    const match = texto.match(pattern.regex);
    if (match) {
      const simboloMoeda = match[1].trim();
      const valorTexto = match[2].trim();
      
      // Detectar moeda
      let moedaInfo = null;
      if (pattern.moeda) {
        moedaInfo = MOEDAS[pattern.moeda];
      } else {
        // Tentar detectar moeda pelo símbolo
        const simboloUpper = simboloMoeda.toUpperCase();
        moedaInfo = MOEDAS[simboloUpper] || MOEDAS[simboloMoeda] || MOEDAS[simboloMoeda.toLowerCase()];
      }

      // Se não encontrou a moeda, usar padrão genérico
      if (!moedaInfo) {
        moedaInfo = { codigo: simboloUpper, nome: simboloMoeda, simbolo: simboloMoeda };
      }

      // Extrair valor numérico
      let valorNumerico = null;
      try {
        // Remover separadores de milhar e normalizar separador decimal
        let valorLimpo = valorTexto
          .replace(/\./g, '') // Remove pontos (podem ser milhar ou decimal)
          .replace(/,/g, '.'); // Converte vírgulas em pontos

        // Tentar detectar se o último ponto/vírgula é decimal
        const ultimoPonto = valorTexto.lastIndexOf('.');
        const ultimaVirgula = valorTexto.lastIndexOf(',');
        
        if (ultimoPonto > ultimaVirgula && ultimoPonto > valorTexto.length - 3) {
          // Provavelmente formato americano: 1,234.56
          valorLimpo = valorTexto.replace(/,/g, '').replace(/\./g, '.');
        } else if (ultimaVirgula > ultimoPonto && ultimaVirgula > valorTexto.length - 3) {
          // Provavelmente formato brasileiro/europeu: 1.234,56
          valorLimpo = valorTexto.replace(/\./g, '').replace(/,/g, '.');
        }

        valorNumerico = parseFloat(valorLimpo);
        
        if (isNaN(valorNumerico)) {
          // Tentar parse direto
          valorNumerico = parseFloat(valorTexto.replace(/[^\d.,]/g, '').replace(',', '.'));
        }
      } catch (error) {
        console.warn('Erro ao converter valor numérico:', error);
      }

      // Formatar preço para exibição
      const precoFormatado = formatarPreco(valorNumerico, moedaInfo);

      return {
        preco: precoFormatado,
        preco_valor: valorNumerico,
        moeda: moedaInfo.codigo,
        moeda_nome: moedaInfo.nome,
        moeda_simbolo: moedaInfo.simbolo
      };
    }
  }

  return null;
}

/**
 * Formata um valor numérico como preço
 * @param {number} valor - Valor numérico
 * @param {Object} moedaInfo - Informações da moeda
 * @returns {string} - Preço formatado
 */
function formatarPreco(valor, moedaInfo) {
  if (valor === null || isNaN(valor)) {
    return `${moedaInfo.simbolo} --`;
  }

  // Formatação baseada na moeda
  let valorFormatado;
  
  if (moedaInfo.codigo === 'JPY') {
    // Iene não usa decimais
    valorFormatado = Math.round(valor).toLocaleString('ja-JP');
  } else if (moedaInfo.codigo === 'BRL') {
    // Real brasileiro: R$ 1.234,56
    valorFormatado = valor.toLocaleString('pt-BR', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    });
  } else if (moedaInfo.codigo === 'EUR') {
    // Euro: € 1.234,56
    valorFormatado = valor.toLocaleString('de-DE', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    });
  } else {
    // Formato padrão (USD, GBP, etc.): $ 1,234.56
    valorFormatado = valor.toLocaleString('en-US', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    });
  }

  return `${moedaInfo.simbolo} ${valorFormatado}`;
}

/**
 * Lista todas as moedas suportadas
 * @returns {Array} - Array com informações de todas as moedas
 */
function getMoedasSuportadas() {
  const moedasUnicas = {};
  
  Object.values(MOEDAS).forEach(moeda => {
    if (!moedasUnicas[moeda.codigo]) {
      moedasUnicas[moeda.codigo] = moeda;
    }
  });

  return Object.values(moedasUnicas);
}

module.exports = {
  extrairPreco,
  formatarPreco,
  getMoedasSuportadas,
  MOEDAS
};

