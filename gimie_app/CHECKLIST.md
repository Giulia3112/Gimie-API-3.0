# ✅ Checklist - Gimie App Flutter

## 📋 Checklist de Rodar o Projeto

### Antes de Começar

- [ ] Flutter SDK instalado (versão 3.0.0+)
- [ ] Dart SDK instalado
- [ ] Android Studio / VS Code configurado
- [ ] Emulador Android/iOS configurado OU dispositivo físico conectado

### Configuração Inicial

- [ ] Navegar para pasta `gimie_app`
- [ ] Executar `flutter pub get`
- [ ] Verificar que todas as dependências foram instaladas
- [ ] Configurar URL da API em `lib/services/api_service.dart`
  - [ ] Emulador Android: `http://10.0.2.2:3000/api`
  - [ ] iOS Simulator: `http://localhost:3000/api`
  - [ ] Dispositivo físico: `http://SEU_IP:3000/api`

### Backend API

- [ ] Navegar para pasta raiz (`Gimie-Main`)
- [ ] Executar `npm install` (se necessário)
- [ ] Executar `npm start`
- [ ] Verificar que API está rodando em `http://localhost:3000`
- [ ] Testar endpoint: `http://localhost:3000/api/links` (deve retornar JSON)

### Executar App

- [ ] Verificar dispositivos: `flutter devices`
- [ ] Executar: `flutter run`
- [ ] App deve abrir no dispositivo/emulador
- [ ] Onboarding deve aparecer primeiro

### Testar Funcionalidades

#### Navegação
- [ ] Onboarding com 3 páginas funciona
- [ ] Botão "Next →" navega corretamente
- [ ] BottomNavigationBar aparece após onboarding
- [ ] Todas as abas navegam corretamente
- [ ] FAB central abre modal

#### Telas
- [ ] Feed mostra posts
- [ ] Conversas lista contatos
- [ ] Chat envia/recebe mensagens
- [ ] Perfil mostra informações do usuário
- [ ] Settings overlay abre e fecha
- [ ] Pastes mostra categorias
- [ ] Produtos carregam (da API ou mock)

#### API Integration
- [ ] Produtos são carregados da API (se API estiver rodando)
- [ ] Fallback para dados mockados funciona (se API não estiver disponível)
- [ ] Preços são exibidos corretamente
- [ ] Múltiplas moedas são suportadas

## 🔧 Onde Trocar Dados/Imagens

### Dados Mockados

**Arquivo:** `lib/data/mock_data.dart`

- [ ] Usuários: Modificar lista `users`
- [ ] Posts: Modificar lista `posts`
- [ ] Conversas: Modificar lista `conversations`
- [ ] Categorias: Modificar lista `categories`
- [ ] Produtos mock: Modificar lista `mockProducts`

### Imagens

**Opções:**

1. **URLs Externas (atual):**
   - Picsum: `https://picsum.photos/300/300?random=1`
   - Pravatar: `https://i.pravatar.cc/150?img=12`
   - Unsplash: `https://source.unsplash.com/300x300/?product`

2. **Imagens Locais:**
   - Adicionar imagens em `assets/images/`
   - Configurar em `pubspec.yaml`:
     ```yaml
     flutter:
       assets:
         - assets/images/
     ```
   - Usar: `Image.asset('assets/images/nome.jpg')`

3. **API Backend:**
   - Produtos já vêm com `imagem` da API
   - Modificar campo `imagem` no banco de dados

### Cores

**Arquivo:** `lib/theme/app_theme.dart`

- [ ] Primary: `#6B1F2B`
- [ ] Background: `#F7F1E8`
- [ ] Chat Header: `#F3DEE2`
- [ ] Orange: `#FF7A1A`

### Textos/Strings

- [ ] Títulos: Modificar diretamente nos arquivos de tela
- [ ] Placeholders: Modificar `hintText` nos TextFields
- [ ] Mensagens: Modificar em `mock_data.dart`

## 🐛 Troubleshooting

### Problema: App não compila

**Solução:**
```bash
flutter clean
flutter pub get
flutter run
```

### Problema: Erro de conexão com API

**Verificar:**
- [ ] API está rodando?
- [ ] URL correta em `api_service.dart`?
- [ ] Mesma rede Wi-Fi (dispositivo físico)?
- [ ] Firewall não está bloqueando?

### Problema: Imagens não carregam

**Solução:**
- [ ] Verificar conexão com internet
- [ ] URLs estão válidas?
- [ ] Usar `cached_network_image` (já configurado)

### Problema: Navegação não funciona

**Verificar:**
- [ ] `go_router` está instalado?
- [ ] Rotas estão corretas em `app_router.dart`?
- [ ] Context está disponível?

## 📱 Testes por Tela

### OnboardingScreen
- [ ] 3 páginas aparecem
- [ ] Indicadores de página funcionam
- [ ] Botão "Next →" navega
- [ ] Última página mostra "Get Started →"

### FeedScreen
- [ ] Lista de posts aparece
- [ ] Avatar clicável abre perfil
- [ ] Imagens carregam
- [ ] Menu "..." aparece

### ConversationsScreen
- [ ] Lista de conversas aparece
- [ ] Busca funciona (UI)
- [ ] Toque abre chat

### ChatScreen
- [ ] Mensagens aparecem
- [ ] Input funciona
- [ ] Botão enviar funciona
- [ ] Scroll automático ao enviar

### ProfileScreen
- [ ] Avatar aparece
- [ ] Contadores aparecem
- [ ] Cards "Pastes" e "Posts" aparecem
- [ ] Grid de conteúdo aparece
- [ ] Ícone de settings abre overlay

### SettingsOverlay
- [ ] Overlay aparece
- [ ] Lista de itens aparece
- [ ] Botão "Voltar" funciona

### PastesCategoriesScreen
- [ ] Grid de categorias aparece
- [ ] Imagens carregam
- [ ] Toque navega para produtos

### PastesItemsScreen
- [ ] Grid de produtos aparece
- [ ] Produtos da API carregam (se disponível)
- [ ] Fallback para mock funciona
- [ ] Preços aparecem corretamente
- [ ] Botão "Shop Now" aparece

## ✅ Status Final

- [ ] App compila sem erros
- [ ] Todas as telas navegam corretamente
- [ ] API conecta (quando disponível)
- [ ] Dados mockados funcionam (quando API não disponível)
- [ ] Design corresponde às especificações
- [ ] Cores estão corretas
- [ ] Navegação está fluida

## 🎯 Próximos Passos (Opcional)

- [ ] Implementar autenticação
- [ ] Adicionar persistência local
- [ ] Implementar funcionalidades de wishlist
- [ ] Adicionar testes
- [ ] Otimizar performance
- [ ] Adicionar animações
- [ ] Melhorar tratamento de erros

---

**Última atualização:** Após implementação inicial completa

