# 🎨 Guia de Assets - Gimie App

## 📁 Estrutura Criada

```
gimie_app/
└── assets/
    ├── images/          ← Imagens gerais (PNG, JPG, WebP)
    ├── icons/           ← Ícones (SVG, PNG)
    └── illustrations/   ← Ilustrações (SVG, PNG)
```

## 🚀 Como Adicionar Assets

### 1. Coloque os arquivos nas pastas corretas

**Imagens de produtos/perfis:**
```
assets/images/produto-exemplo.png
```

**Ícones:**
```
assets/icons/home.svg
assets/icons/messages.svg
```

**Ilustrações:**
```
assets/illustrations/onboarding.svg
```

### 2. O `pubspec.yaml` já está configurado!

Não precisa fazer nada - os caminhos já estão adicionados:
```yaml
assets:
  - assets/images/
  - assets/icons/
  - assets/illustrations/
```

### 3. Execute (após adicionar novos assets)

```bash
flutter pub get
```

### 4. Use no código

**PNG/JPG:**
```dart
Image.asset('assets/images/produto-exemplo.png')
```

**SVG (precisa adicionar pacote):**
```dart
// 1. Adicione ao pubspec.yaml:
dependencies:
  flutter_svg: ^2.0.0

// 2. Use:
import 'package:flutter_svg/flutter_svg.dart';

SvgPicture.asset('assets/icons/home.svg')
```

## 📦 Pacote Recomendado para SVG

Para usar SVG, adicione ao `pubspec.yaml`:

```yaml
dependencies:
  flutter_svg: ^2.0.0
```

Depois execute:
```bash
flutter pub get
```

## 🎯 Exemplos Práticos

### Substituir Placeholder de Avatar

```dart
// Antes (usando URL):
CircleAvatar(
  backgroundImage: CachedNetworkImageProvider(user.avatarUrl),
)

// Depois (usando asset local):
CircleAvatar(
  backgroundImage: AssetImage('assets/images/default-avatar.png'),
)
```

### Ícone Customizado

```dart
// SVG
SvgPicture.asset(
  'assets/icons/custom-icon.svg',
  width: 24,
  height: 24,
  color: AppTheme.primary,
)

// PNG
Image.asset(
  'assets/icons/custom-icon.png',
  width: 24,
  height: 24,
)
```

### Ilustração de Onboarding

```dart
SvgPicture.asset(
  'assets/illustrations/onboarding-1.svg',
  width: 300,
  height: 300,
)
```

## 🔧 Otimização de Assets

### Antes de Adicionar:

1. **PNG/JPG:**
   - Comprima em: https://tinypng.com
   - Reduza tamanho mantendo qualidade

2. **SVG:**
   - Otimize em: https://jakearchibald.github.io/svgomg/
   - Remova metadados desnecessários

3. **Tamanhos Recomendados:**
   - Ícones: 24x24, 48x48, 96x96
   - Imagens: máximo 2000px (largura)
   - Ilustrações: SVG (sem limite de tamanho)

## 📋 Checklist

- [ ] Assets organizados nas pastas corretas
- [ ] `pubspec.yaml` configurado (já está!)
- [ ] `flutter pub get` executado
- [ ] Assets testados no app
- [ ] Imagens otimizadas

## 🎨 Onde Usar Assets no App

### Telas que podem usar assets:

1. **OnboardingScreen:**
   - Ilustrações: `assets/illustrations/onboarding-*.svg`

2. **FeedScreen:**
   - Placeholder de posts: `assets/images/placeholder-post.png`

3. **ProfileScreen:**
   - Avatar padrão: `assets/images/default-avatar.png`

4. **PastesItemsScreen:**
   - Ícone de produto: `assets/icons/product.svg`
   - Placeholder: `assets/images/product-placeholder.png`

5. **MainShell (BottomNavigation):**
   - Ícones customizados: `assets/icons/home.svg`, etc.

---

**Pronto para adicionar seus assets!** 🎉

Basta colocar os arquivos nas pastas e usar no código!

