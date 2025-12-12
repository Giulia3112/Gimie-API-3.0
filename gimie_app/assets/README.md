# 📁 Estrutura de Assets

## 📂 Pastas de Assets

### `assets/images/`
**Uso:** Imagens gerais do app
- Fotos de produtos
- Imagens de perfil
- Backgrounds
- Banners

**Formatos recomendados:**
- PNG (com transparência quando necessário)
- JPG (para fotos)
- WebP (melhor compressão)

**Exemplo:**
```
assets/images/
├── products/
│   ├── laptop.png
│   └── smartphone.jpg
├── profiles/
│   └── default-avatar.png
└── backgrounds/
    └── gradient-bg.png
```

### `assets/icons/`
**Uso:** Ícones do app
- Ícones de navegação
- Ícones de ação
- Logos pequenos

**Formatos recomendados:**
- SVG (preferencial - escalável)
- PNG (quando SVG não disponível)

**Exemplo:**
```
assets/icons/
├── home.svg
├── messages.svg
├── profile.svg
└── logo.svg
```

### `assets/illustrations/`
**Uso:** Ilustrações e gráficos
- Ilustrações de onboarding
- Empty states
- Ilustrações de erro/sucesso

**Formatos recomendados:**
- SVG (preferencial)
- PNG (alta resolução)

**Exemplo:**
```
assets/illustrations/
├── onboarding-1.svg
├── onboarding-2.svg
├── empty-state.svg
└── error-illustration.svg
```

## 🎨 Como Usar no Código

### Imagens PNG/JPG

```dart
Image.asset('assets/images/products/laptop.png')
```

### SVG (requer pacote `flutter_svg`)

1. Adicione ao `pubspec.yaml`:
```yaml
dependencies:
  flutter_svg: ^2.0.0
```

2. Use no código:
```dart
import 'package:flutter_svg/flutter_svg.dart';

SvgPicture.asset('assets/icons/home.svg')
```

### Com Cached Network Image (já configurado)

```dart
CachedNetworkImage(
  imageUrl: 'https://exemplo.com/imagem.jpg',
  placeholder: (context, url) => Image.asset('assets/images/placeholder.png'),
  errorWidget: (context, url, error) => Image.asset('assets/images/error.png'),
)
```

## 📋 Boas Práticas

1. **Nomenclatura:**
   - Use nomes descritivos: `icon-home.svg` não `icon1.svg`
   - Use kebab-case: `product-image.png` não `productImage.png`

2. **Organização:**
   - Agrupe por categoria em subpastas
   - Mantenha estrutura consistente

3. **Otimização:**
   - Comprima imagens antes de adicionar
   - Use SVG quando possível (menor tamanho)
   - Para PNG, considere WebP

4. **Tamanhos:**
   - Ícones: 24x24, 48x48, 96x96
   - Imagens: múltiplos de 2 (2x, 3x para diferentes densidades)
   - Ilustrações: SVG (escalável)

## 🔄 Após Adicionar Assets

Sempre execute após adicionar novos assets:

```bash
flutter pub get
```

Ou reinicie o app com hot restart (R no terminal).

## 📱 Densidades de Tela

Flutter suporta diferentes densidades automaticamente:

```
assets/images/
├── logo.png          (1x - base)
├── 2.0x/
│   └── logo.png     (2x - retina)
└── 3.0x/
    └── logo.png     (3x - super retina)
```

Mas para SVG, não precisa - é escalável!

## ✅ Checklist

- [ ] Assets organizados nas pastas corretas
- [ ] `pubspec.yaml` atualizado com caminhos
- [ ] `flutter pub get` executado
- [ ] Assets testados no app
- [ ] Imagens otimizadas (tamanho reduzido)

---

**Dica:** Use ferramentas como:
- **TinyPNG** para comprimir PNG/JPG
- **SVGO** para otimizar SVG
- **ImageOptim** para batch optimization

