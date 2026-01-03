# Dockline Build Dosyaları

## 🚀 Hızlı Başlangıç

### Tek Komutla Her İkisini Birden
```cmd
build-all.bat
```
Bu dosya hem installer hem de portable build yapar.

### Sadece Installer
```cmd
build-installer.bat
```
Sadece kurulum dosyası (`Dockline-Setup-1.0.0.exe`) oluşturur.

### Sadece Portable
```cmd
build-portable.bat
```
Sadece portable versiyon (`Dockline-Portable-1.0.0.exe`) oluşturur.

## 📁 Dosya Açıklamaları

### `build-all.bat` ⭐ (Önerilen)
- Hem installer hem portable build yapar
- Otomatik process temizleme
- Otomatik cache temizleme
- Detaylı sonuç gösterimi
- Dosya boyutlarını gösterir

### `build-installer.bat`
- Sadece installer build
- Kurulum dosyası oluşturur
- Daha hızlı (tek build)

### `build-portable.bat`
- Sadece portable build
- Taşınabilir versiyon oluşturur
- Kurulum gerektirmez

## 📦 Çıktı Dosyaları

Build başarılı olduğunda:
- `dist/Dockline-Setup-1.0.0.exe` - Kurulum dosyası
- `dist/Dockline-Portable-1.0.0.exe` - Portable versiyon

## ⚙️ Özellikler

Tüm build dosyaları:
- ✅ Otomatik process temizleme (Electron, Node)
- ✅ Otomatik cache temizleme
- ✅ Code signing devre dışı (geliştirme için)
- ✅ Hata kontrolü
- ✅ Dosya boyutu gösterimi
- ✅ Türkçe karakter desteği

## 🔧 Sorun Giderme

### Build Başarısız Oluyor
1. Tüm Electron/Node process'lerini kapatın
2. `dist` klasörünü silin
3. Tekrar deneyin

### Code Signing Hatası
- Tüm build dosyaları code signing'i otomatik devre dışı bırakır
- Sorun devam ederse cache'i manuel temizleyin:
  ```cmd
  rmdir /s /q "%LOCALAPPDATA%\electron-builder"
  ```

## 📝 Notlar

- İlk build uzun sürebilir (~5-10 dakika)
- Sonraki build'ler daha hızlıdır
- Build sırasında bilgisayarı kapatmayın
- İnternet bağlantısı gerekir (Electron indirilir)


