# Gimie App - Flutter

App Flutter conectado à API Gimie para gerenciamento de produtos e wishlists.

## 🚀 Como Rodar o Projeto

### Pré-requisitos

- Flutter SDK (versão 3.0.0 ou superior)
- Dart SDK
- Android Studio / VS Code com extensões Flutter
- Emulador Android/iOS ou dispositivo físico

### Instalação

1. **Navegue até a pasta do app:**
   ```bash
   cd gimie_app
   ```

2. **Instale as dependências:**
   ```bash
   flutter pub get
   ```

3. **Configure a URL da API:**
   
   Abra o arquivo `lib/services/api_service.dart` e ajuste a constante `baseUrl`:
   
   - **Emulador Android:** `http://10.0.2.2:3000/api`
   - **iOS Simulator:** `http://localhost:3000/api`
   - **Dispositivo físico:** `http://SEU_IP_LOCAL:3000/api`
   
   Para descobrir seu IP local:
   - Windows: `ipconfig` (procure por IPv4)
   - Mac/Linux: `ifconfig` ou `ip addr`

4. **Certifique-se de que a API está rodando:**
   ```bash
   # Na pasta raiz do projeto (Gimie-Main)
   npm start
   ```

5. **Execute o app:**
   
   **IMPORTANTE:** Execute sempre da pasta `gimie_app`!
   
   ```bash
   cd gimie_app
   flutter run -d chrome
   ```
   
   Ou para ver dispositivos disponíveis:
   ```bash
   flutter devices
   flutter run -d web
   ```

## 📱 Estrutura do Projeto

```
lib/
├── main.dart                 # Ponto de entrada
├── theme/
│   └── app_theme.dart        # Tema e paleta de cores
├── models/                   # Modelos de dados
│   ├── user.dart
│   ├── product.dart
│   ├── post.dart
│   ├── conversation.dart
│   ├── message.dart
│   └── category.dart
├── services/
│   └── api_service.dart      # Serviço de comunicação com API
├── providers/
│   └── product_provider.dart # Gerenciamento de estado
├── routes/
│   └── app_router.dart       # Configuração de rotas
├── screens/                  # Telas do app
│   ├── onboarding_screen.dart
│   ├── main_shell.dart
│   ├── feed_screen.dart
│   ├── conversations_screen.dart
│   ├── chat_screen.dart
│   ├── profile_screen.dart
│   ├── settings_overlay.dart
│   ├── pastes_categories_screen.dart
│   └── pastes_items_screen.dart
└── data/
    └── mock_data.dart        # Dados mockados para desenvolvimento
```

## 🎨 Paleta de Cores

- **Primary (Vinho):** `#6B1F2B`
- **Background (Bege):** `#F7F1E8`
- **Chat Header (Rosé):** `#F3DEE2`
- **Orange (CTA):** `#FF7A1A`

## 🔄 Onde Trocar Dados/Imagens

### Dados Mockados

Os dados mockados estão em `lib/data/mock_data.dart`. Você pode:
- Modificar usuários, posts, conversas, etc.
- Adicionar novos dados de exemplo

### Imagens

As imagens são carregadas via URLs. Para trocar:

1. **Imagens de perfil:** Modifique `avatarUrl` nos modelos `User`
2. **Imagens de posts:** Modifique `imageUrl` nos modelos `Post`
3. **Imagens de produtos:** A API retorna `imagem` do produto, ou use placeholders do Picsum

**Sugestões de serviços de imagens:**
- Picsum: `https://picsum.photos/300/300?random=1`
- Unsplash: `https://source.unsplash.com/300x300/?product`
- Pravatar: `https://i.pravatar.cc/150?img=12`

### Conectar com API Real

O app já está configurado para conectar com a API. Para usar dados reais:

1. Certifique-se de que a API está rodando na porta 3000
2. Ajuste `baseUrl` em `lib/services/api_service.dart`
3. Os produtos serão carregados automaticamente na tela `PastesItemsScreen`

## 📋 Checklist de Funcionalidades

### ✅ Implementado

- [x] Onboarding com 3 páginas
- [x] Navegação principal com BottomNavigationBar
- [x] FAB central com modal de ações
- [x] Feed de posts
- [x] Tela de conversas
- [x] Chat individual
- [x] Perfil de usuário
- [x] Overlay de configurações
- [x] Categorias de Pastes
- [x] Lista de produtos (conectada à API)
- [x] Tema customizado conforme design
- [x] Suporte a múltiplas moedas (via API)

### 🚧 Pendente (TODOs no código)

- [ ] Criar novo post
- [ ] Criar novo paste/wish
- [ ] Funcionalidade de "Shop Now"
- [ ] Editar perfil
- [ ] Sistema de autenticação
- [ ] Notificações push

## 🔧 Troubleshooting

### Erro de conexão com API

1. Verifique se a API está rodando: `npm start` na pasta raiz
2. Verifique o IP/URL em `api_service.dart`
3. Para dispositivo físico, certifique-se de que está na mesma rede Wi-Fi
4. Verifique firewall/antivírus que possam bloquear conexões

### Erro de compilação

```bash
flutter clean
flutter pub get
flutter run
```

### Imagens não carregam

- Verifique conexão com internet
- URLs podem estar inválidas
- Use `cached_network_image` que já está configurado

## 📦 Dependências Principais

- `go_router`: Navegação declarativa
- `provider`: Gerenciamento de estado
- `http`: Requisições HTTP
- `cached_network_image`: Cache de imagens
- `intl`: Formatação de datas/números

## 🎯 Próximos Passos

1. Implementar autenticação de usuários
2. Adicionar persistência local (SharedPreferences/Hive)
3. Implementar funcionalidades de wishlist
4. Adicionar notificações
5. Melhorar tratamento de erros
6. Adicionar testes unitários e de integração

## 📝 Notas

- O app usa dados mockados por padrão para desenvolvimento
- A conexão com a API é opcional (fallback para mock data)
- Todas as imagens usam placeholders que podem ser substituídos
- O design segue fielmente as especificações fornecidas

