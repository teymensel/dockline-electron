# Hızlı Build Rehberi

## ⚠️ Code Signing Sorunu Çözümü

Build sırasında "Cannot create symbolic link" hatası alıyorsanız:

### Yöntem 1: PowerShell Script (Önerilen)

```powershell
.\build-installer.ps1
```

Bu script:
- Cache'i otomatik temizler
- Code signing'i devre dışı bırakır
- Build'i çalıştırır

### Yöntem 2: Manuel

```powershell
# 1. Cache temizle
Remove-Item -Path "$env:LOCALAPPDATA\electron-builder\Cache\winCodeSign" -Recurse -Force

# 2. Code signing'i devre dışı bırak
$env:CSC_IDENTITY_AUTO_DISCOVERY = "false"

# 3. Build çalıştır
npm run build:installer
```

### Yöntem 3: Batch Dosyası

```cmd
build-simple.bat
```

## ✅ Build Başarılı Olduğunda

Kurulum dosyası şurada olacak:
- `dist/Dockline-Setup-1.0.0.exe`

## 📝 Notlar

- Code signing olmadan build yapmak geliştirme için sorun değil
- Production için code signing sertifikası gerekir
- `package.json` içinde `"sign": null` zaten var, bu yeterli


