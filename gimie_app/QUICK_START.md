# ⚡ Quick Start - Rodar o App

## 🚀 Comando Rápido

**Sempre execute da pasta `gimie_app`:**

```bash
cd gimie_app
flutter run -d chrome
```

## 📋 Passo a Passo

### 1. Navegar para a pasta do app
```bash
cd gimie_app
```

### 2. Verificar dispositivos disponíveis
```bash
flutter devices
```

Você deve ver:
- ✅ Chrome (web)
- ✅ Edge (web)

### 3. Rodar no Chrome
```bash
flutter run -d chrome
```

### 4. Aguardar compilação
- O Flutter vai compilar o app
- Abrir automaticamente no Chrome
- Mostrar a URL (ex: `http://localhost:xxxxx`)

## 🔧 Comandos Úteis

### Ver dispositivos
```bash
flutter devices
```

### Rodar em modo release (mais rápido)
```bash
flutter run -d chrome --release
```

### Limpar e recompilar
```bash
flutter clean
flutter pub get
flutter run -d chrome
```

### Hot Reload (quando app estiver rodando)
- Pressione `r` no terminal para hot reload
- Pressione `R` para hot restart
- Pressione `q` para sair

## ⚠️ Erro Comum

**Erro:** `No pubspec.yaml file found`

**Solução:** Você está no diretório errado!
```bash
# Certifique-se de estar em:
cd gimie_app
# Depois execute:
flutter run -d chrome
```

## 📱 Estrutura de Pastas

```
Gimie-Main/
├── gimie_app/          ← VOCÊ PRECISA ESTAR AQUI
│   ├── lib/
│   ├── web/
│   └── pubspec.yaml   ← Este arquivo precisa existir
└── ...
```

## ✅ Checklist

- [ ] Navegou para `gimie_app`
- [ ] Executou `flutter devices` (vê Chrome/Edge)
- [ ] Executou `flutter run -d chrome`
- [ ] App abriu no navegador
- [ ] Consegue navegar pelas telas

---

**Dica:** Crie um atalho/alias no PowerShell:

```powershell
# Adicionar ao perfil do PowerShell
function RunGimie {
    cd C:\Users\alvar\Gimie-Main\gimie_app
    flutter run -d chrome
}

# Depois só executar:
RunGimie
```

