# Dockline Kurulum Dosyası Oluşturma Rehberi

## Kurulum Dosyası Oluşturma

### 1. Geliştirme Ortamı Hazırlığı

```bash
# Bağımlılıkları yükleyin
npm install
```

### 2. Installer Oluşturma

```bash
# Kurulum dosyası oluştur
npm run build:installer
```

Bu komut:
- `Dockline-Setup.exe` oluşturur
- Multi-language desteği (İngilizce/Türkçe)
- Özel kurulum dizini seçimi
- Bileşen seçimi (Desktop shortcut, Start Menu)
- `dist/` klasörüne kaydeder

### 3. Portable Versiyon

```bash
# Portable (taşınabilir) versiyon
npm run build:portable
```

Bu komut:
- `Dockline-Portable.exe` oluşturur
- Kurulum gerektirmez
- Herhangi bir yere kopyalanıp çalıştırılabilir

### 4. Her İkisini Birden

```bash
# Hem installer hem portable
npm run build:all
```

## Kurulum Dosyası Özellikleri

### ✅ Multi-Language Support
- İngilizce
- Türkçe
- Kurulum sırasında dil seçimi

### ✅ Özel Kurulum Dizini
- Kullanıcı istediği dizini seçebilir
- Varsayılan: `C:\Program Files\Dockline`
- Portable: Uygulama klasörü

### ✅ Bileşen Seçimi
- Ana uygulama (zorunlu)
- Desktop shortcut (opsiyonel)
- Start Menu entry (opsiyonel)

### ✅ Otomatik Yapılandırma
- Kurulum sonrası otomatik dizin oluşturma
- Registry kayıtları
- Kısayollar

## Klasör Yapısı

Kurulum sonrası yapı:

```
Dockline/
├── Dockline.exe          # Ana uygulama
├── resources/            # Electron kaynakları
├── www/                  # Web projeleri
├── bin/                  # Servis binary'leri (Apache, MySQL, vs.)
├── config/               # Yapılandırma dosyaları
├── logs/                 # Log dosyaları
└── Uninstall.exe        # Kaldırma programı
```

## Portable Mod

Portable modda:
- Tüm dosyalar tek klasörde
- Registry kullanılmaz
- Herhangi bir yere kopyalanabilir
- USB'den çalıştırılabilir

## Gelişmiş Özellikler

### Otomatik Dizin Tespiti

Uygulama kurulum dizinini otomatik tespit eder:
1. Portable mod kontrolü
2. Registry'den okuma
3. Uygulama yolundan tespit
4. Varsayılan: `C:\Dockline`

### XAMPP Entegrasyonu

Kurulum sonrası:
- XAMPP otomatik tespit edilir
- Servisler entegre edilir
- Config dosyaları uyarlanır

## Build Ayarları

`package.json` içinde `build` bölümünden:
- Installer görünümü
- Dil desteği
- Kısayollar
- Dosya dahil etme/çıkarma

## Sorun Giderme

### Installer Oluşturulamıyor

```bash
# Electron Builder'ı yeniden yükleyin
npm install electron-builder --save-dev
```

### Icon Görünmüyor

- `assets/icon.ico` dosyasının varlığını kontrol edin
- 256x256 veya daha büyük olmalı

### Dil Dosyaları Eksik

- `build/locales/` klasörüne dil dosyalarını ekleyin
- NSIS dil paketlerini yükleyin

## Dağıtım

### Installer Dağıtımı
- `dist/Dockline-Setup.exe` dosyasını paylaşın
- Boyut: ~150-200 MB (tüm bağımlılıklar dahil)

### Portable Dağıtımı
- `dist/Dockline-Portable.exe` dosyasını paylaşın
- ZIP olarak sıkıştırılabilir

## Notlar

- İlk build uzun sürebilir (tüm bağımlılıklar indirilir)
- Sonraki build'ler daha hızlıdır
- Build cache `node_modules/.cache/electron-builder` altındadır


