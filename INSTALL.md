# Dockline Kurulum Rehberi

## Sistem Gereksinimleri

- **İşletim Sistemi:** Windows 10/11 (64-bit)
- **RAM:** Minimum 4GB (Önerilen: 8GB+)
- **Disk Alanı:** Minimum 2GB boş alan
- **Yönetici Yetkileri:** Bazı özellikler için gerekli (SSL sertifikası, hosts dosyası düzenleme)

## Kurulum Adımları

### 1. Geliştirme Ortamı Kurulumu

```bash
# Node.js 18+ kurulu olmalı
node --version

# Projeyi klonlayın
git clone <repository-url>
cd dockline

# Bağımlılıkları yükleyin
npm install
```

### 2. Geliştirme Modunda Çalıştırma

```bash
npm run dev
```

Bu komut:
- Electron uygulamasını geliştirme modunda başlatır
- DevTools'u otomatik açar
- Hot reload özelliğini etkinleştirir

### 3. Production Build

```bash
# Windows installer oluştur
npm run build:win
```

Build çıktısı `dist/` klasöründe olacaktır.

## İlk Kurulum Sonrası

1. **Dizin Yapısı:** Dockline ilk çalıştırmada `C:\Dockline` dizinini oluşturur:
   ```
   C:\Dockline\
   ├── bin\          # Servis binary'leri
   ├── www\          # Web projeleriniz
   ├── config\       # Yapılandırma dosyaları
   └── logs\         # Log dosyaları
   ```

2. **Servis Binary'lerini Yerleştirme:**
   - Apache, MySQL, PHP, Redis binary'lerini `C:\Dockline\bin\` altına yerleştirin
   - Örnek yapı:
     ```
     C:\Dockline\bin\
     ├── apache\
     │   └── bin\
     │       └── httpd.exe
     ├── mysql\
     │   └── bin\
     │       └── mysqld.exe
     ├── php\
     │   ├── php-8.3.21\
     │   ├── php-8.2.14\
     │   └── php-8.1.27\
     └── redis\
         └── redis-server.exe
     ```

3. **Yapılandırma:**
   - İlk açılışta Settings'ten tercihlerinizi ayarlayın
   - Auto-start Services'i açarak servislerin otomatik başlamasını sağlayın

## Sorun Giderme

### Servisler Başlamıyor

1. Portların boş olduğundan emin olun (80, 443, 3306, 6379)
2. Yönetici olarak çalıştırın
3. Firewall ayarlarını kontrol edin

### SSL Sertifikası Hatası

- Yönetici yetkileriyle çalıştırın
- OpenSSL'in sistem PATH'inde olduğundan emin olun

### PHP Versiyon Değiştirme Çalışmıyor

- PHP binary'lerinin doğru dizinde olduğundan emin olun
- php.ini dosyalarının mevcut olduğunu kontrol edin

## Geliştirme İpuçları

### Yeni Özellik Ekleme

1. `src/main/services/` altına yeni servis modülü ekleyin
2. `src/main/main.js` içinde IPC handler'ları tanımlayın
3. `src/renderer/js/` altına UI mantığını ekleyin
4. `src/renderer/index.html` içine UI bileşenlerini ekleyin

### Stil Değişiklikleri

- Ana stil dosyası: `src/renderer/styles/main.css`
- CSS değişkenleri `:root` içinde tanımlı
- Glass effect için `backdrop-filter: blur()` kullanılıyor

## Destek

Sorunlarınız için:
- GitHub Issues açın
- Dokümantasyonu kontrol edin
- Log dosyalarını inceleyin: `C:\Dockline\logs\`



