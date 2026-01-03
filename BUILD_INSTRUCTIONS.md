# Dockline Build Talimatları

## 🚀 Kurulum Dosyası Oluşturma

### Hızlı Başlangıç

```bash
# 1. Bağımlılıkları yükle
npm install

# 2. Kurulum dosyasını oluştur
npm run build:installer
```

Bu komut `dist/Dockline-Setup-1.0.0.exe` dosyasını oluşturur.

## 📦 Build Seçenekleri

### 1. Installer (Kurulum Dosyası)
```bash
npm run build:installer
```
- **Çıktı:** `dist/Dockline-Setup-1.0.0.exe`
- **Özellikler:**
  - Multi-language (TR/EN)
  - Özel kurulum dizini seçimi
  - Desktop ve Start Menu kısayolları
  - Uninstaller dahil

### 2. Portable (Taşınabilir)
```bash
npm run build:portable
```
- **Çıktı:** `dist/Dockline-Portable-1.0.0.exe`
- **Özellikler:**
  - Kurulum gerektirmez
  - Herhangi bir yere kopyalanabilir
  - USB'den çalıştırılabilir
  - Registry kullanmaz

### 3. Her İkisi Birden
```bash
npm run build:all
```

## 📁 Kurulum Sonrası Klasör Yapısı

```
Dockline/                          (Kurulum dizini)
├── Dockline.exe                   # Ana uygulama
├── resources/                     # Electron kaynakları
│   ├── app.asar                   # Paketlenmiş uygulama
│   └── ...
├── www/                           # Web projeleri (otomatik oluşturulur)
├── bin/                           # Servis binary'leri (XAMPP entegrasyonu)
│   ├── apache/                    # Apache (XAMPP'ten)
│   ├── mysql/                     # MySQL (XAMPP'ten)
│   └── ...
├── config/                         # Yapılandırma dosyaları
│   ├── httpd.conf                 # Apache config
│   ├── settings.json              # Uygulama ayarları
│   └── vhosts/                    # Virtual hosts
├── logs/                          # Log dosyaları
└── Uninstall.exe                  # Kaldırma programı
```

## 🔧 Gelişmiş Ayarlar

### Kurulum Dizini Değiştirme

Kurulum sırasında kullanıcı istediği dizini seçebilir:
- Varsayılan: `C:\Program Files\Dockline`
- Özel: Kullanıcı seçimi

### Otomatik Dizin Tespiti

Uygulama kurulum dizinini şu sırayla tespit eder:
1. Portable mod kontrolü
2. Registry'den okuma
3. Uygulama yolundan tespit
4. Varsayılan: `C:\Dockline`

## 🌍 Dil Desteği

Kurulum sırasında dil seçimi:
- 🇹🇷 Türkçe
- 🇬🇧 English

## ⚙️ Build Yapılandırması

`package.json` içindeki `build` bölümünden:
- Icon ayarları
- Dil desteği
- Kısayollar
- Dosya dahil etme/çıkarma

## 📝 Notlar

- İlk build uzun sürebilir (~5-10 dakika)
- Sonraki build'ler daha hızlıdır (cache kullanır)
- Build cache: `node_modules/.cache/electron-builder`
- Installer boyutu: ~150-200 MB
- Portable boyutu: ~150-200 MB

## 🐛 Sorun Giderme

### Build Başarısız Oluyor

```bash
# Cache'i temizle
rm -rf node_modules/.cache/electron-builder
# veya Windows'ta
rmdir /s node_modules\.cache\electron-builder

# Yeniden build et
npm run build:installer
```

### Icon Görünmüyor

- `assets/icon.ico` dosyasının varlığını kontrol edin
- 256x256 veya daha büyük olmalı
- ICO formatında olmalı

### Dil Dosyaları Eksik

- NSIS dil paketleri otomatik indirilir
- İnternet bağlantısı gerekir

## 🎯 Dağıtım

### Installer Dağıtımı
1. `dist/Dockline-Setup-1.0.0.exe` dosyasını paylaşın
2. Kullanıcı çift tıklayarak kurulum yapar
3. Kurulum sonrası `Dockline.exe` çalıştırılır

### Portable Dağıtımı
1. `dist/Dockline-Portable-1.0.0.exe` dosyasını paylaşın
2. Kullanıcı herhangi bir yere kopyalar
3. Çift tıklayarak çalıştırır

## ✅ Test

Build sonrası test:
1. Installer'ı çalıştırın
2. Farklı bir dizine kurun
3. Uygulamayı başlatın
4. Apache/MySQL servislerini test edin


