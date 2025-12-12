# 🚀 Guia Rápido de Setup - Gimie App

## Passo a Passo para Rodar o App

### 1. Instalar Flutter

Se ainda não tiver o Flutter instalado:

```bash
# Verificar instalação
flutter doctor
```

### 2. Clonar/Navegar para o Projeto

```bash
cd gimie_app
```

### 3. Instalar Dependências

```bash
flutter pub get
```

### 4. Configurar API

**IMPORTANTE:** Antes de rodar o app, configure a URL da API:

1. Abra `lib/services/api_service.dart`
2. Altere a constante `baseUrl` conforme seu ambiente:

```dart
// Para Emulador Android
static const String baseUrl = 'http://10.0.2.2:3000/api';

// Para iOS Simulator
static const String baseUrl = 'http://localhost:3000/api';

// Para Dispositivo Físico (substitua pelo seu IP)
static const String baseUrl = 'http://192.168.1.100:3000/api';
```

**Como descobrir seu IP:**
- Windows: Execute `ipconfig` no CMD
- Mac/Linux: Execute `ifconfig` ou `ip addr`

### 5. Iniciar a API Backend

Em outro terminal, na pasta raiz do projeto:

```bash
# Na pasta Gimie-Main (raiz)
npm install  # Se ainda não instalou
npm start
```

A API deve estar rodando em `http://localhost:3000`

### 6. Rodar o App Flutter

```bash
# Listar dispositivos disponíveis
flutter devices

# Rodar no dispositivo/emulador
flutter run
```

## ✅ Checklist de Verificação

Antes de rodar, verifique:

- [ ] Flutter instalado e funcionando (`flutter doctor`)
- [ ] Dependências instaladas (`flutter pub get`)
- [ ] URL da API configurada corretamente
- [ ] API backend rodando na porta 3000
- [ ] Emulador/dispositivo conectado e reconhecido

## 🐛 Problemas Comuns

### "Connection refused" ou erro de rede

- Verifique se a API está rodando
- Confirme o IP/URL em `api_service.dart`
- Para dispositivo físico: certifique-se de estar na mesma rede Wi-Fi
- Desative firewall temporariamente para testar

### App não compila

```bash
flutter clean
flutter pub get
flutter run
```

### Imagens não aparecem

- Verifique conexão com internet
- As imagens usam URLs externas (picsum, pravatar)
- Em ambiente offline, use imagens locais

## 📱 Testando Funcionalidades

### Com API Conectada

1. **Adicionar Produto:**
   - Navegue até Pastes > Categoria > Ver produtos
   - Os produtos virão da API automaticamente

2. **Ver Produtos:**
   - A tela de produtos carrega dados da API
   - Se a API não estiver disponível, usa dados mockados

### Sem API (Modo Offline)

- O app funciona normalmente com dados mockados
- Todas as telas estão funcionais
- Navegação completa implementada

## 🎨 Personalização

### Trocar Imagens

1. **Avatares:** Edite `avatarUrl` em `lib/data/mock_data.dart`
2. **Posts:** Edite `imageUrl` nos objetos `Post`
3. **Produtos:** A API retorna `imagem`, ou use placeholders

### Trocar Cores

Edite `lib/theme/app_theme.dart` - todas as cores estão definidas no topo do arquivo.

### Adicionar Dados Mockados

Edite `lib/data/mock_data.dart` para adicionar:
- Novos usuários
- Novos posts
- Novas conversas
- Novas categorias

## 📚 Próximos Passos

1. Implementar autenticação
2. Adicionar persistência local
3. Implementar funcionalidades de wishlist
4. Adicionar testes
5. Publicar na Play Store/App Store

---

**Dúvidas?** Consulte o `README.md` principal para mais detalhes.

