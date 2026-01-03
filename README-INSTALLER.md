# Dockline Profesyonel Installer

## 📦 Oluşturulan Dosyalar

### 1. GUI Installer (PowerShell)
- **Dosya**: `dist/Dockline-Installer-GUI.ps1`
- **Özellikler**:
  - ✅ Modern Windows Forms GUI
  - ✅ İlerleme çubuğu
  - ✅ Dosya durumu gösterimi
  - ✅ Kurulum dizini seçimi
  - ✅ Desktop ve Start Menu shortcut'ları
  - ✅ Detaylı log gösterimi

### 2. Basit Installer (Batch)
- **Dosya**: `dist/Dockline-Installer.bat`
- **Özellikler**:
  - ✅ Basit ve hızlı
  - ✅ Yönetici yetkisi kontrolü
  - ✅ Otomatik kurulum

## 🚀 .EXE Installer Oluşturma

### Yöntem 1: PS2EXE ile (Önerilen)

```powershell
# PS2EXE yükle
Install-Module -Name ps2exe -Force -Scope CurrentUser

# .exe oluştur
Import-Module ps2exe
Invoke-ps2exe -inputFile "dist\Dockline-Installer-GUI.ps1" -outputFile "dist\Dockline-Setup-1.0.0.exe" -title "Dockline Installer" -requireAdmin -noConsole
```

### Yöntem 2: Otomatik Script

```cmd
build\create-exe-installer.bat
```

## 📋 Kullanım

### GUI Installer (.ps1)
```powershell
powershell -ExecutionPolicy Bypass -File "dist\Dockline-Installer-GUI.ps1"
```

### Basit Installer (.bat)
```cmd
dist\Dockline-Installer.bat
```

**NOT**: Her iki installer da yönetici yetkisi gerektirir!

## ✨ Özellikler

- ✅ Modern GUI arayüz
- ✅ İlerleme çubuğu (0-100%)
- ✅ Dosya durumu gösterimi
- ✅ Kurulum dizini seçimi
- ✅ Desktop shortcut
- ✅ Start Menu shortcut
- ✅ Detaylı log
- ✅ Hata yönetimi

## 📝 Notlar

- Installer, `dist\win-unpacked` klasöründeki dosyaları kullanır
- Yönetici yetkisi gereklidir
- Kurulum dizini varsayılan: `C:\Program Files\Dockline`


