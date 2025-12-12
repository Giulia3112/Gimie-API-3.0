# 🌐 Rodar App Flutter na Web

## ✅ Suporte Web Adicionado!

O app agora pode rodar no navegador (Chrome/Edge) sem precisar de emulador ou dispositivo físico.

## 🚀 Como Rodar

### Opção 1: Chrome (Recomendado)

```bash
flutter run -d chrome
```

### Opção 2: Edge

```bash
flutter run -d edge
```

### Opção 3: Listar e escolher

```bash
# Ver dispositivos disponíveis
flutter devices

# Rodar no primeiro dispositivo web encontrado
flutter run -d web
```

## 📱 Testar no Navegador

1. Execute um dos comandos acima
2. O Flutter vai:
   - Compilar o app
   - Abrir automaticamente no navegador
   - Mostrar a URL (geralmente `http://localhost:xxxxx`)

3. O app vai abrir no navegador e você pode testar todas as funcionalidades!

## 🔧 Troubleshooting

### Erro: "No devices found"

**Solução:**
```bash
flutter devices
```

Se Chrome/Edge aparecerem, use:
```bash
flutter run -d chrome
```

### Erro de CORS na API

A API já está configurada com CORS permitindo todas as origens (`*`), então não deve haver problemas.

Se houver, verifique:
- A URL da API está correta em `lib/services/api_service.dart`
- A API está rodando e acessível

### App não carrega

**Solução:**
```bash
flutter clean
flutter pub get
flutter run -d chrome
```

## 📊 Recursos Web

- ✅ Todas as telas funcionam
- ✅ Navegação completa
- ✅ Conexão com API
- ✅ Imagens carregam
- ✅ Responsivo (adapta ao tamanho da janela)

## 🎯 Próximos Passos

### Para Testar em Dispositivo Móvel Real:

1. **Android:**
   - Conecte dispositivo via USB
   - Ative "Depuração USB" nas opções de desenvolvedor
   - Execute: `flutter run`

2. **iOS (Mac apenas):**
   - Conecte iPhone/iPad
   - Confie no computador no dispositivo
   - Execute: `flutter run`

### Para Usar Emulador:

1. **Android Emulator:**
   ```bash
   flutter emulators --launch <emulator_id>
   flutter run
   ```

2. **iOS Simulator (Mac apenas):**
   ```bash
   open -a Simulator
   flutter run
   ```

## 💡 Dica

Para desenvolvimento rápido, usar web é mais rápido:
- Compilação mais rápida
- Hot reload funciona
- Fácil de debugar
- Não precisa de dispositivo/emulador

---

**Agora você pode rodar:** `flutter run -d chrome` 🚀

