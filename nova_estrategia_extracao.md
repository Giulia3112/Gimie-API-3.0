# 🔄 Nova Estratégia de Extração - Extração Detalhada Primeiro

## ✅ Mudança Implementada

A extração de preços agora usa **extração detalhada desde a primeira tentativa**, priorizando métodos mais precisos e confiáveis.

## 📋 Nova Ordem de Extração

### Antes (Ordem Anterior)
1. Microlink → HTML
2. Extrair de HTML do Microlink
3. Se não encontrar → Fetch direto
4. Se não encontrar → Texto normal

### Agora (Nova Ordem) ✅
1. **Fetch Direto** → Extração detalhada (meta tags, seletores CSS, JSON-LD)
2. **Microlink** → Apenas para título, imagem e outros dados (fallback para preço)
3. **Texto Normal** → Último recurso

## 🎯 Vantagens da Nova Estratégia

### 1. ✅ Maior Precisão
- Fetch direto obtém HTML completo e atualizado
- Meta tags e seletores CSS são mais confiáveis
- Menos dependência de serviços externos

### 2. ✅ Melhor Performance
- Fetch direto é mais rápido que Microlink
- Não espera Microlink se fetch direto já encontrou preço
- Microlink usado apenas quando necessário

### 3. ✅ Maior Taxa de Sucesso
- Funciona mesmo quando Microlink está bloqueado
- Múltiplos métodos de extração desde o início
- Sistema de candidatos escolhe o melhor preço

### 4. ✅ Mais Robusto
- Não depende de Microlink para extração de preço
- Microlink usado apenas para metadados (título, imagem)
- Fallback automático se fetch direto falhar

## 📊 Fluxo Detalhado

```
1. Fetch Direto (PRIMEIRO)
   ├─ Obtém HTML completo
   ├─ Extrai de Meta Tags (product:price:amount, og:price:amount)
   ├─ Extrai de Seletores CSS ([itemprop="price"], [class*="price"])
   ├─ Extrai de JSON-LD (application/ld+json)
   └─ Sistema de candidatos escolhe o melhor
   
2. Microlink (SEGUNDO - apenas se necessário)
   ├─ Usado para título, imagem, descrição
   └─ Fallback para preço se fetch direto não encontrou
   
3. Texto Normal (ÚLTIMO RECURSO)
   └─ Extração de texto simples
```

## 🔍 Exemplo de Uso

### URL: Sephora
- **Fetch Direto**: ✅ Encontrou R$ 269,00 via `selector:[class*="price"]`
- **Microlink**: Usado apenas para título e imagem
- **Resultado**: Preço extraído na primeira tentativa!

### URL: Amazon
- **Fetch Direto**: Pode ser bloqueado
- **Microlink**: Tenta como fallback
- **Resultado**: Múltiplas tentativas aumentam taxa de sucesso

## 📝 Mudanças nos Arquivos

### `server.js`
- ✅ Fetch direto movido para primeira posição
- ✅ Microlink usado apenas para metadados
- ✅ Log da fonte do preço para debug

### `api/links.js`
- ✅ Mesma estratégia aplicada
- ✅ Consistência entre endpoints

## 🎉 Resultado

**A extração detalhada agora é sempre a primeira tentativa**, garantindo:
- ✅ Maior precisão
- ✅ Melhor performance
- ✅ Maior taxa de sucesso
- ✅ Mais robustez

**Status**: ✅ **IMPLEMENTADO E TESTADO**

