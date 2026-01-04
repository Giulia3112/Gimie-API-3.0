/**
 * Módulo de extração e normalização de preços
 * Suporta múltiplas moedas e formatos
 * Versão melhorada com extração de HTML, meta tags e seletores CSS
 */

const cheerio = require('cheerio');
const axios = require('axios');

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

/**
 * Padrões de propriedades comuns que contêm preços em objetos JavaScript
 */
const PRICE_PROPERTY_PATTERNS = [
  'price', 'preco', 'preço', 'valor', 'value', 'amount', 'cost', 'custo',
  'finalPrice', 'final_price', 'precoFinal', 'preco_final',
  'salePrice', 'sale_price', 'precoVenda', 'preco_venda',
  'originalPrice', 'original_price', 'precoOriginal', 'preco_original',
  'currentPrice', 'current_price', 'precoAtual', 'preco_atual',
  'listPrice', 'list_price', 'precoLista', 'preco_lista',
  'offers', 'offer', 'ofertas', 'oferta'
];

/**
 * Extrai preço de código JavaScript (objetos, JSON, variáveis)
 * @param {string} codigoJS - Código JavaScript onde buscar o preço
 * @returns {Object|null} - Objeto com preco, preco_valor, moeda ou null se não encontrar
 */
function extrairPrecoDeJS(codigoJS) {
  if (!codigoJS || typeof codigoJS !== 'string') {
    return null;
  }

  // Tentar extrair de JSON/JSON-LD primeiro
  const jsonResult = extrairPrecoDeJSON(codigoJS);
  if (jsonResult) {
    return jsonResult;
  }

  // Tentar extrair de objetos JavaScript
  const objetoResult = extrairPrecoDeObjetoJS(codigoJS);
  if (objetoResult) {
    return objetoResult;
  }

  // Tentar extrair de variáveis JavaScript
  const variavelResult = extrairPrecoDeVariavelJS(codigoJS);
  if (variavelResult) {
    return variavelResult;
  }

  // Como último recurso, tentar extrair como texto normal
  return extrairPreco(codigoJS);
}

/**
 * Extrai preço de JSON ou JSON-LD
 * @param {string} texto - Texto contendo JSON
 * @returns {Object|null} - Objeto com informações do preço ou null
 */
function extrairPrecoDeJSON(texto) {
  try {
    // Procurar por JSON-LD (application/ld+json)
    const jsonLdMatch = texto.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>(.*?)<\/script>/is);
    if (jsonLdMatch) {
      const jsonData = JSON.parse(jsonLdMatch[1]);
      const resultado = buscarPrecoEmObjeto(jsonData);
      if (resultado) return resultado;
    }

    // Procurar por objetos JSON simples
    const jsonMatch = texto.match(/\{[\s\S]*"@type"[\s\S]*"Product"[\s\S]*\}/i);
    if (jsonMatch) {
      try {
        const jsonData = JSON.parse(jsonMatch[0]);
        const resultado = buscarPrecoEmObjeto(jsonData);
        if (resultado) return resultado;
      } catch (e) {
        // Tentar extrair JSON mais flexível
        const jsonFlexivel = extrairJSONFlexivel(jsonMatch[0]);
        if (jsonFlexivel) {
          const resultado = buscarPrecoEmObjeto(jsonFlexivel);
          if (resultado) return resultado;
        }
      }
    }

    // Procurar por qualquer objeto JSON válido
    const jsonObjetos = texto.match(/\{[^{}]*(?:price|preco|valor|value|amount)[^{}]*\}/gi);
    if (jsonObjetos) {
      for (const jsonStr of jsonObjetos) {
        try {
          const jsonData = JSON.parse(jsonStr);
          const resultado = buscarPrecoEmObjeto(jsonData);
          if (resultado) return resultado;
        } catch (e) {
          // Continuar tentando outros objetos
        }
      }
    }
  } catch (error) {
    console.warn('Erro ao processar JSON:', error.message);
  }

  return null;
}

/**
 * Extrai preço de objetos JavaScript (var obj = {...})
 * @param {string} codigo - Código JavaScript
 * @returns {Object|null} - Objeto com informações do preço ou null
 */
function extrairPrecoDeObjetoJS(codigo) {
  try {
    // Padrões comuns de objetos JavaScript com preços
    const padroes = [
      // const produto = { price: 100, currency: 'BRL' }
      /(?:const|let|var)\s+\w+\s*=\s*\{[^}]*?(?:price|preco|valor|value|amount)[^}]*\}/gi,
      // produto.price = 100
      /(?:price|preco|valor|value|amount)\s*[:=]\s*([\d.,]+)/gi,
      // { price: 100, currency: 'USD' }
      /\{\s*(?:price|preco|valor|value|amount)\s*[:=]\s*([\d.,]+)[^}]*\}/gi
    ];

    for (const padrao of padroes) {
      const matches = codigo.matchAll(padrao);
      for (const match of matches) {
        const valorTexto = match[1] || match[0];
        const precoInfo = processarValorEncontrado(valorTexto, codigo);
        if (precoInfo) return precoInfo;
      }
    }

    // Procurar por propriedades específicas
    for (const prop of PRICE_PROPERTY_PATTERNS) {
      const regex = new RegExp(`${prop}\\s*[:=]\\s*([\\d.,]+)`, 'gi');
      const match = regex.exec(codigo);
      if (match) {
        const precoInfo = processarValorEncontrado(match[1], codigo);
        if (precoInfo) return precoInfo;
      }
    }
  } catch (error) {
    console.warn('Erro ao processar objeto JavaScript:', error.message);
  }

  return null;
}

/**
 * Extrai preço de variáveis JavaScript
 * @param {string} codigo - Código JavaScript
 * @returns {Object|null} - Objeto com informações do preço ou null
 */
function extrairPrecoDeVariavelJS(codigo) {
  try {
    // Padrões de variáveis com nomes relacionados a preço
    const padroes = [
      /(?:const|let|var)\s+(?:price|preco|valor|value|amount)\s*=\s*([\d.,]+)/gi,
      /(?:const|let|var)\s+\w*price\w*\s*=\s*([\d.,]+)/gi,
      /(?:const|let|var)\s+\w*preco\w*\s*=\s*([\d.,]+)/gi
    ];

    for (const padrao of padroes) {
      const matches = codigo.matchAll(padrao);
      for (const match of matches) {
        const precoInfo = processarValorEncontrado(match[1], codigo);
        if (precoInfo) return precoInfo;
      }
    }
  } catch (error) {
    console.warn('Erro ao processar variável JavaScript:', error.message);
  }

  return null;
}

/**
 * Busca preço em um objeto JavaScript/JSON recursivamente
 * @param {Object} obj - Objeto para buscar
 * @param {number} profundidade - Profundidade máxima de busca (padrão: 5)
 * @returns {Object|null} - Objeto com informações do preço ou null
 */
function buscarPrecoEmObjeto(obj, profundidade = 5) {
  if (profundidade <= 0 || !obj || typeof obj !== 'object') {
    return null;
  }

  // Verificar propriedades diretas
  for (const prop of PRICE_PROPERTY_PATTERNS) {
    if (obj[prop] !== undefined && obj[prop] !== null) {
      const valor = obj[prop];
      
      // Se for um número, processar diretamente
      if (typeof valor === 'number') {
        const moeda = detectarMoedaDoObjeto(obj);
        const moedaInfo = MOEDAS[moeda] || MOEDAS['BRL'];
        return {
          preco: formatarPreco(valor, moedaInfo),
          preco_valor: valor,
          moeda: moedaInfo.codigo,
          moeda_nome: moedaInfo.nome,
          moeda_simbolo: moedaInfo.simbolo
        };
      }
      
      // Se for string, tentar extrair preço
      if (typeof valor === 'string') {
        const precoInfo = extrairPreco(valor);
        if (precoInfo) {
          return precoInfo;
        }
        
        // Tentar converter string para número
        const numValor = parseFloat(valor.replace(/[^\d.,]/g, '').replace(',', '.'));
        if (!isNaN(numValor)) {
          const moeda = detectarMoedaDoObjeto(obj);
          const moedaInfo = MOEDAS[moeda] || MOEDAS['BRL'];
          return {
            preco: formatarPreco(numValor, moedaInfo),
            preco_valor: numValor,
            moeda: moedaInfo.codigo,
            moeda_nome: moedaInfo.nome,
            moeda_simbolo: moedaInfo.simbolo
          };
        }
      }
      
      // Se for objeto, buscar recursivamente
      if (typeof valor === 'object' && !Array.isArray(valor)) {
        const resultado = buscarPrecoEmObjeto(valor, profundidade - 1);
        if (resultado) return resultado;
      }
      
      // Se for array, buscar no primeiro elemento
      if (Array.isArray(valor) && valor.length > 0) {
        const resultado = buscarPrecoEmObjeto(valor[0], profundidade - 1);
        if (resultado) return resultado;
      }
    }
  }

  // Buscar recursivamente em todas as propriedades
  for (const key in obj) {
    if (obj.hasOwnProperty(key) && typeof obj[key] === 'object') {
      const resultado = buscarPrecoEmObjeto(obj[key], profundidade - 1);
      if (resultado) return resultado;
    }
  }

  return null;
}

/**
 * Detecta a moeda de um objeto baseado em suas propriedades
 * @param {Object} obj - Objeto para analisar
 * @returns {string} - Código da moeda ou 'BRL' como padrão
 */
function detectarMoedaDoObjeto(obj) {
  if (!obj || typeof obj !== 'object') {
    return 'BRL';
  }

  const propriedadesMoeda = ['currency', 'moeda', 'currencyCode', 'currency_code', 'priceCurrency', 'price_currency'];
  
  for (const prop of propriedadesMoeda) {
    if (obj[prop]) {
      const moeda = String(obj[prop]).toUpperCase();
      if (MOEDAS[moeda]) {
        return moeda;
      }
    }
  }

  return 'BRL';
}

/**
 * Processa um valor encontrado e retorna informações do preço
 * @param {string} valorTexto - Texto com o valor
 * @param {string} contexto - Contexto onde o valor foi encontrado
 * @returns {Object|null} - Objeto com informações do preço ou null
 */
function processarValorEncontrado(valorTexto, contexto) {
  if (!valorTexto) return null;

  // Tentar extrair preço do texto diretamente
  const precoInfo = extrairPreco(valorTexto);
  if (precoInfo) return precoInfo;

  // Tentar converter para número
  const valorNumerico = parseFloat(valorTexto.replace(/[^\d.,]/g, '').replace(',', '.'));
  if (!isNaN(valorNumerico) && valorNumerico > 0) {
    // Tentar detectar moeda do contexto
    const moeda = detectarMoedaDoContexto(contexto);
    const moedaInfo = MOEDAS[moeda] || MOEDAS['BRL'];
    return {
      preco: formatarPreco(valorNumerico, moedaInfo),
      preco_valor: valorNumerico,
      moeda: moedaInfo.codigo,
      moeda_nome: moedaInfo.nome,
      moeda_simbolo: moedaInfo.simbolo
    };
  }

  return null;
}

/**
 * Detecta moeda do contexto do código
 * @param {string} contexto - Contexto do código
 * @returns {string} - Código da moeda ou 'BRL' como padrão
 */
function detectarMoedaDoContexto(contexto) {
  if (!contexto) return 'BRL';

  // Procurar por propriedades de moeda no contexto
  const moedaMatch = contexto.match(/(?:currency|moeda)\s*[:=]\s*["']?([A-Z]{3}|[R$€$£¥])/i);
  if (moedaMatch) {
    const moeda = moedaMatch[1].toUpperCase();
    if (MOEDAS[moeda]) {
      return moeda;
    }
  }

  // Procurar por símbolos de moeda próximos
  for (const [simbolo, info] of Object.entries(MOEDAS)) {
    if (contexto.includes(simbolo)) {
      return info.codigo;
    }
  }

  return 'BRL';
}

/**
 * Extrai JSON de forma flexível (tenta corrigir JSON malformado)
 * @param {string} texto - Texto que pode conter JSON
 * @returns {Object|null} - Objeto JSON parseado ou null
 */
function extrairJSONFlexivel(texto) {
  try {
    // Tentar parse direto
    return JSON.parse(texto);
  } catch (e) {
    // Tentar extrair apenas o objeto principal
    const objetoMatch = texto.match(/\{[\s\S]*\}/);
    if (objetoMatch) {
      try {
        return JSON.parse(objetoMatch[0]);
      } catch (e2) {
        // Tentar corrigir aspas simples
        const corrigido = objetoMatch[0].replace(/'/g, '"');
        try {
          return JSON.parse(corrigido);
        } catch (e3) {
          return null;
        }
      }
    }
  }
  return null;
}

/**
 * Parseia um número de preço de forma mais robusta
 * @param {string|number} raw - Valor bruto (string ou número)
 * @returns {number|null} - Valor numérico parseado ou null
 */
function parsePriceNumber(raw) {
  if (!raw) return null;
  
  // Se já for número, retornar
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return raw;
  }

  let s = String(raw).trim();
  
  // Pega o primeiro "bloco" que pareça preço
  const match = s.match(/-?\d[\d\s.,]*\d|\d/);
  if (!match) return null;
  
  s = match[0].replace(/\s/g, '');
  
  // Heurística: Se tiver "." e "," -> o último separador geralmente é decimal
  const lastDot = s.lastIndexOf('.');
  const lastComma = s.lastIndexOf(',');
  
  let normalized = s;
  
  if (lastDot !== -1 && lastComma !== -1) {
    const decimalIsComma = lastComma > lastDot;
    if (decimalIsComma) {
      // Formato brasileiro/europeu: 1.234,56
      normalized = s.replace(/\./g, '').replace(',', '.');
    } else {
      // Formato americano: 1,234.56
      normalized = s.replace(/,/g, '');
    }
  } else if (lastComma !== -1) {
    // Só vírgula: pode ser decimal (99,90) ou milhar (1,234)
    const decimals = s.length - lastComma - 1;
    if (decimals === 2) {
      normalized = s.replace(/\./g, '').replace(',', '.');
    } else {
      normalized = s.replace(/,/g, '');
    }
  } else if (lastDot !== -1) {
    // Só ponto: pode ser decimal (99.90) ou milhar (1.234)
    const decimals = s.length - lastDot - 1;
    if (decimals === 2) {
      normalized = s.replace(/,/g, '');
    } else {
      normalized = s.replace(/\./g, '');
    }
  }
  
  const num = Number(normalized);
  if (!Number.isFinite(num)) return null;
  
  return num;
}

/**
 * Candidato de preço encontrado
 * @typedef {Object} PriceCandidate
 * @property {number} value - Valor numérico do preço
 * @property {string|null} currency - Código da moeda
 * @property {string} source - Fonte da extração
 */

/**
 * Escolhe o melhor candidato entre múltiplos preços encontrados
 * @param {Array<PriceCandidate>} candidates - Array de candidatos
 * @returns {PriceCandidate|null} - Melhor candidato ou null
 */
function pickBestCandidate(candidates) {
  if (!candidates || candidates.length === 0) return null;
  
  // Filtrar candidatos válidos
  const filtered = candidates
    .filter(c => c && Number.isFinite(c.value) && c.value > 0)
    .sort((a, b) => a.value - b.value);
  
  if (!filtered.length) return null;
  
  // Heurística: evitar preços muito baixos (tipo 1, 2 - podem ser parcelamento/juros)
  // Mas sem conhecer o produto, escolhemos o menor acima de 5
  const above5 = filtered.find(c => c.value >= 5);
  
  return above5 || filtered[0];
}

/**
 * Extrai preços de Meta Tags (OG, Twitter, Product)
 * @param {cheerio.CheerioAPI} $ - Instância do Cheerio
 * @returns {Array<PriceCandidate>} - Array de candidatos encontrados
 */
function extrairPrecoDeMetaTags($) {
  const candidates = [];
  
  const metaProps = [
    'product:price:amount',
    'og:price:amount',
    'twitter:data1', // às vezes preço
  ];
  
  for (const prop of metaProps) {
    const content = $(`meta[property="${prop}"]`).attr('content') || 
                    $(`meta[name="${prop}"]`).attr('content');
    
    if (!content) continue;
    
    const value = parsePriceNumber(content);
    if (!value) continue;
    
    // Moeda pode vir em outro meta
    let currency = null;
    if (prop.includes('price:amount')) {
      const baseProp = prop.replace(':amount', '');
      currency = $(`meta[property="${baseProp}:currency"]`).attr('content') ||
                 $(`meta[name="${baseProp}:currency"]`).attr('content');
    }
    
    if (!currency) {
      currency = detectarMoedaDoTexto(content);
    }
    
    candidates.push({
      value,
      currency: currency ? currency.toUpperCase() : null,
      source: `meta:${prop}`
    });
  }
  
  return candidates;
}

/**
 * Extrai preços de seletores CSS comuns
 * @param {cheerio.CheerioAPI} $ - Instância do Cheerio
 * @returns {Array<PriceCandidate>} - Array de candidatos encontrados
 */
function extrairPrecoDeSeletores($) {
  const candidates = [];
  
  const selectors = [
    '[itemprop="price"]',
    '[data-testid*="price"]',
    '[class*="price"]',
    '[id*="price"]',
    'meta[itemprop="price"]',
  ];
  
  for (const sel of selectors) {
    $(sel).each((_, el) => {
      const tag = el.tagName?.toLowerCase?.();
      
      let text = '';
      if (tag === 'meta') {
        text = $(el).attr('content') || '';
      } else {
        text = $(el).text() || '';
      }
      
      if (!text) return;
      
      const value = parsePriceNumber(text);
      if (!value) return;
      
      // Tentar detectar moeda
      let currency = null;
      if (tag === 'meta') {
        currency = $(el).attr('content') ? detectarMoedaDoTexto($(el).attr('content')) : null;
      } else {
        currency = detectarMoedaDoTexto(text);
      }
      
      // Verificar atributo currency
      if (!currency) {
        currency = $(el).attr('currency') ? String($(el).attr('currency')).toUpperCase() : null;
      }
      
      candidates.push({
        value,
        currency,
        source: `selector:${sel}`
      });
    });
  }
  
  return candidates;
}

/**
 * Detecta moeda em um texto
 * @param {string} text - Texto para analisar
 * @returns {string|null} - Código da moeda ou null
 */
function detectarMoedaDoTexto(text) {
  if (!text) return null;
  
  // 1) Código explícito
  const codeMatch = text.match(/\b(BRL|USD|EUR|GBP|JPY|INR|KRW|TRY|ILS|VND|CNY|ARS|MXN|CAD|AUD|CHF)\b/i);
  if (codeMatch) {
    return codeMatch[1].toUpperCase();
  }
  
  // 2) Símbolo
  const symbols = [
    { symbol: 'R$', code: 'BRL' },
    { symbol: 'US$', code: 'USD' },
    { symbol: '$', code: 'USD' },
    { symbol: '€', code: 'EUR' },
    { symbol: '£', code: 'GBP' },
    { symbol: '¥', code: 'JPY' },
    { symbol: 'CN¥', code: 'CNY' },
    { symbol: 'AR$', code: 'ARS' },
    { symbol: 'MX$', code: 'MXN' },
    { symbol: 'CA$', code: 'CAD' },
    { symbol: 'A$', code: 'AUD' },
  ];
  
  for (const { symbol, code } of symbols) {
    if (text.includes(symbol)) {
      return code;
    }
  }
  
  return null;
}

/**
 * Faz fetch direto do HTML de uma URL
 * @param {string} url - URL para buscar
 * @param {Object} opts - Opções
 * @param {number} opts.timeoutMs - Timeout em milissegundos
 * @returns {Promise<{ok: boolean, html: string, status: number}>}
 */
async function fetchHtml(url, opts = {}) {
  const { timeoutMs = 15000 } = opts;
  
  try {
    const response = await axios.get(url, {
      timeout: timeoutMs,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      maxRedirects: 5,
    });
    
    return {
      ok: response.status === 200,
      html: response.data,
      status: response.status
    };
  } catch (error) {
    return {
      ok: false,
      html: '',
      status: error.response?.status || 500,
      error: error.message
    };
  }
}

/**
 * Detecta se o HTML parece estar bloqueado (captcha, robot check, etc.)
 * @param {string} html - HTML para analisar
 * @returns {boolean} - true se parece bloqueado
 */
function detectarBloqueio(html) {
  if (!html) return true;
  
  const bloqueioPatterns = [
    /captcha/i,
    /robot check/i,
    /access denied/i,
    /unusual traffic/i,
    /please verify you are human/i,
    /cloudflare/i,
  ];
  
  return bloqueioPatterns.some(pattern => pattern.test(html));
}

/**
 * Extrai preço de HTML usando múltiplos métodos
 * @param {string} html - HTML para analisar
 * @returns {Object|null} - Objeto com informações do preço ou null
 */
function extrairPrecoDeHTML(html) {
  if (!html || typeof html !== 'string') {
    return null;
  }
  
  try {
    const $ = cheerio.load(html);
    const candidates = [];
    
    // 1. Extrair de JSON-LD (já temos, mas vamos melhorar)
    const jsonLdCandidates = extrairPrecoDeJSONLD($);
    candidates.push(...jsonLdCandidates);
    
    // 2. Extrair de Meta Tags
    const metaCandidates = extrairPrecoDeMetaTags($);
    candidates.push(...metaCandidates);
    
    // 3. Extrair de Seletores CSS
    const selectorCandidates = extrairPrecoDeSeletores($);
    candidates.push(...selectorCandidates);
    
    // 4. Escolher o melhor candidato
    const best = pickBestCandidate(candidates);
    
    if (!best) return null;
    
    // Converter para formato padrão
    const moedaInfo = MOEDAS[best.currency] || MOEDAS['BRL'];
    
    return {
      preco: formatarPreco(best.value, moedaInfo),
      preco_valor: best.value,
      moeda: moedaInfo.codigo,
      moeda_nome: moedaInfo.nome,
      moeda_simbolo: moedaInfo.simbolo,
      source: best.source
    };
  } catch (error) {
    console.warn('Erro ao processar HTML:', error.message);
    return null;
  }
}

/**
 * Extrai preços de JSON-LD usando Cheerio
 * @param {cheerio.CheerioAPI} $ - Instância do Cheerio
 * @returns {Array<PriceCandidate>} - Array de candidatos encontrados
 */
function extrairPrecoDeJSONLD($) {
  const candidates = [];
  
  const scripts = $('script[type="application/ld+json"]');
  
  scripts.each((_, el) => {
    const txt = $(el).text();
    if (!txt) return;
    
    let data;
    try {
      data = JSON.parse(txt);
    } catch {
      return;
    }
    
    const list = Array.isArray(data) ? data : [data];
    
    for (const item of list) {
      // Product schema pode estar dentro de @graph
      const nodes = item?.['@graph'] ? item['@graph'] : [item];
      
      for (const node of nodes) {
        // Tenta "offers"
        const offers = node?.offers;
        const offersArr = Array.isArray(offers) ? offers : offers ? [offers] : [];
        
        for (const off of offersArr) {
          const priceRaw = off?.price ?? off?.lowPrice ?? off?.highPrice;
          const currency = (off?.priceCurrency || '').toUpperCase() || null;
          const value = parsePriceNumber(priceRaw);
          
          if (value) {
            candidates.push({
              value,
              currency: currency || null,
              source: 'json-ld'
            });
          }
        }
      }
    }
  });
  
  return candidates;
}

/**
 * Extrai preço de uma URL usando múltiplos métodos
 * @param {string} url - URL para buscar
 * @param {Object} opts - Opções
 * @param {boolean} opts.enableDirectFetch - Habilitar fetch direto quando Microlink falhar
 * @param {number} opts.timeoutMs - Timeout em milissegundos
 * @returns {Promise<Object|null>} - Objeto com informações do preço ou null
 */
async function extrairPrecoDeURL(url, opts = {}) {
  const { enableDirectFetch = true, timeoutMs = 15000 } = opts;
  
  if (!url || typeof url !== 'string') {
    return null;
  }
  
  // Primeiro, tentar com fetch direto se habilitado
  if (enableDirectFetch) {
    try {
      const htmlResponse = await fetchHtml(url, { timeoutMs });
      
      if (htmlResponse.ok && htmlResponse.html) {
        // Verificar se não está bloqueado (mas tentar extrair mesmo assim)
        const estaBloqueado = detectarBloqueio(htmlResponse.html);
        
        if (estaBloqueado) {
          console.warn('HTML parece estar bloqueado, mas tentando extrair mesmo assim...');
        }
        
        // Tentar extrair preço mesmo se parecer bloqueado (às vezes é falso positivo)
        const resultado = extrairPrecoDeHTML(htmlResponse.html);
        if (resultado) {
          return resultado;
        }
      } else {
        console.warn(`Erro ao obter HTML: status ${htmlResponse.status}`);
      }
    } catch (error) {
      console.warn('Erro ao fazer fetch direto:', error.message);
    }
  }
  
  return null;
}

module.exports = {
  extrairPreco,
  extrairPrecoDeJS,
  extrairPrecoDeJSON,
  extrairPrecoDeObjetoJS,
  extrairPrecoDeVariavelJS,
  buscarPrecoEmObjeto,
  formatarPreco,
  getMoedasSuportadas,
  extrairPrecoDeHTML,
  extrairPrecoDeURL,
  fetchHtml,
  parsePriceNumber,
  pickBestCandidate,
  MOEDAS
};

