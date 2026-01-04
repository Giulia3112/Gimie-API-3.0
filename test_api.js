/**
 * Script de teste automatizado para a API Gimie
 * Execute com: node test_api.js
 */

const axios = require('axios');

const BASE_URL = process.env.API_URL || 'http://localhost:3000';
let testsPassed = 0;
let testsFailed = 0;
const results = [];

// Função auxiliar para fazer requisições
async function makeRequest(method, endpoint, data = null) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return { success: true, data: response.data, status: response.status };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data || error.message,
      status: error.response?.status || 500
    };
  }
}

// Função para registrar resultado do teste
function testResult(name, passed, details = '') {
  if (passed) {
    testsPassed++;
    console.log(`✅ ${name}`);
  } else {
    testsFailed++;
    console.log(`❌ ${name}`);
    if (details) {
      console.log(`   ${details}`);
    }
  }
  results.push({ name, passed, details });
}

// Função para aguardar
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Testes
async function runTests() {
  console.log('🧪 Iniciando testes da API Gimie\n');
  console.log(`📍 URL base: ${BASE_URL}\n`);

  // Teste 1: Health Check
  console.log('1. Testando Health Check...');
  const health = await makeRequest('GET', '/health');
  testResult(
    'Health Check',
    health.success && health.data.status === 'ok',
    health.error ? JSON.stringify(health.error) : ''
  );

  // Teste 2: Listar produtos (deve estar vazio inicialmente)
  console.log('\n2. Testando listagem de produtos...');
  const listEmpty = await makeRequest('GET', '/api/links');
  testResult(
    'Listar produtos (vazio)',
    listEmpty.success && Array.isArray(listEmpty.data.products || listEmpty.data),
    listEmpty.error ? JSON.stringify(listEmpty.error) : ''
  );

  // Teste 3: Validação de URL inválida
  console.log('\n3. Testando validação de URL inválida...');
  const invalidUrl = await makeRequest('POST', '/api/links', { url: 'url-invalida' });
  testResult(
    'Validação de URL inválida',
    !invalidUrl.success && invalidUrl.status === 400,
    invalidUrl.success ? 'Deveria ter falhado' : ''
  );

  // Teste 4: Validação de URL vazia
  console.log('\n4. Testando validação de URL vazia...');
  const emptyUrl = await makeRequest('POST', '/api/links', { url: '' });
  testResult(
    'Validação de URL vazia',
    !emptyUrl.success && emptyUrl.status === 400,
    emptyUrl.success ? 'Deveria ter falhado' : ''
  );

  // Teste 5: Extração de produto (exemplo com URL real)
  console.log('\n5. Testando extração de produto...');
  console.log('   (Isso pode demorar alguns segundos...)');
  
  // URL de exemplo - você pode substituir por uma URL real
  const testUrl = 'https://www.amazon.com/dp/B08N5WRWNW';
  const createProduct = await makeRequest('POST', '/api/links', { url: testUrl });
  
  if (createProduct.success) {
    testResult(
      'Extração de produto',
      true,
      `Produto criado: ${createProduct.data.nome || 'Sem nome'}`
    );

    const productId = createProduct.data.id;

    // Teste 6: Buscar produto por ID
    console.log('\n6. Testando busca de produto por ID...');
    const getProduct = await makeRequest('GET', `/api/links/${productId}`);
    testResult(
      'Buscar produto por ID',
      getProduct.success && getProduct.data.id === productId,
      getProduct.error ? JSON.stringify(getProduct.error) : ''
    );

    // Teste 7: Buscar produto com conversão de moeda
    console.log('\n7. Testando conversão de moeda no produto...');
    const convertProduct = await makeRequest('GET', `/api/links/${productId}?currency=USD`);
    testResult(
      'Conversão de moeda no produto',
      convertProduct.success && convertProduct.data.moeda === 'USD',
      convertProduct.error ? JSON.stringify(convertProduct.error) : ''
    );

    // Teste 8: Atualizar produto
    console.log('\n8. Testando atualização de produto...');
    const updateProduct = await makeRequest('PUT', `/api/links/${productId}`, {
      nome: 'Produto Atualizado'
    });
    testResult(
      'Atualizar produto',
      updateProduct.success && updateProduct.data.nome === 'Produto Atualizado',
      updateProduct.error ? JSON.stringify(updateProduct.error) : ''
    );

    // Teste 9: Deletar produto
    console.log('\n9. Testando deleção de produto...');
    const deleteProduct = await makeRequest('DELETE', `/api/links/${productId}`);
    testResult(
      'Deletar produto',
      deleteProduct.success,
      deleteProduct.error ? JSON.stringify(deleteProduct.error) : ''
    );
  } else {
    testResult(
      'Extração de produto',
      false,
      `Erro: ${JSON.stringify(createProduct.error)}. Isso pode ser normal se a URL não for acessível.`
    );
  }

  // Teste 10: Listar moedas suportadas
  console.log('\n10. Testando listagem de moedas...');
  const currencies = await makeRequest('GET', '/api/moedas');
  testResult(
    'Listar moedas',
    currencies.success && currencies.data.currencies && currencies.data.currencies.length > 0,
    currencies.error ? JSON.stringify(currencies.error) : ''
  );

  // Teste 11: Obter taxas de câmbio
  console.log('\n11. Testando taxas de câmbio...');
  const exchangeRates = await makeRequest('GET', '/api/exchange-rates');
  testResult(
    'Taxas de câmbio',
    exchangeRates.success && exchangeRates.data.rates,
    exchangeRates.error ? JSON.stringify(exchangeRates.error) : ''
  );

  // Teste 12: Converter moeda
  console.log('\n12. Testando conversão de moeda...');
  const convert = await makeRequest('POST', '/api/convert', {
    amount: 100,
    from: 'BRL',
    to: 'USD'
  });
  testResult(
    'Conversão de moeda',
    convert.success && convert.data.convertedAmount !== undefined,
    convert.error ? JSON.stringify(convert.error) : ''
  );

  // Teste 13: Produto duplicado (não deve criar duplicata)
  console.log('\n13. Testando produto duplicado...');
  if (createProduct.success) {
    const duplicate = await makeRequest('POST', '/api/links', { url: testUrl });
    testResult(
      'Produto duplicado',
      duplicate.success && duplicate.data.id === createProduct.data.id,
      duplicate.error ? JSON.stringify(duplicate.error) : ''
    );
  }

  // Resumo
  console.log('\n' + '='.repeat(50));
  console.log('📊 RESUMO DOS TESTES');
  console.log('='.repeat(50));
  console.log(`✅ Testes passados: ${testsPassed}`);
  console.log(`❌ Testes falhados: ${testsFailed}`);
  console.log(`📈 Taxa de sucesso: ${((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(1)}%`);
  console.log('='.repeat(50));

  if (testsFailed > 0) {
    console.log('\n⚠️  Alguns testes falharam. Verifique os detalhes acima.');
    process.exit(1);
  } else {
    console.log('\n🎉 Todos os testes passaram!');
    process.exit(0);
  }
}

// Executar testes
runTests().catch(error => {
  console.error('❌ Erro ao executar testes:', error);
  process.exit(1);
});

