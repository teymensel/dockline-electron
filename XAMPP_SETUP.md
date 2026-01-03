# XAMPP Entegrasyon Rehberi

## Otomatik Tespit

Dockline uygulaması başlatıldığında otomatik olarak XAMPP'i tespit eder ve entegre eder.

### Tespit Edilen Yollar:
- `C:\xampp`
- `C:\Program Files\xampp`
- `C:\Program Files (x86)\xampp`
- `D:\xampp`
- `E:\xampp`

## Entegre Edilen Servisler

### ✅ Apache
- Otomatik tespit edilir
- XAMPP'teki Apache config'i kullanılır
- DocumentRoot `C:\Dockline\www` olarak ayarlanır
- Virtual hosts desteği eklenir

### ✅ MySQL
- Otomatik tespit edilir
- XAMPP'teki MySQL config'i kullanılır
- Port 3306 üzerinden çalışır

### ✅ Tomcat (Opsiyonel)
- Tespit edilirse entegre edilir

### ✅ FileZilla (Opsiyonel)
- Tespit edilirse entegre edilir

## Kullanım

### Apache'yi Başlatma

1. Dockline uygulamasını açın
2. Sol panelde "Apache" servisini bulun
3. Toggle switch'i açın (yeşil olacak)
4. Console'da "Apache başarıyla başlatıldı" mesajını göreceksiniz

### Apache'yi Durdurma

1. Apache toggle switch'ini kapatın
2. Apache gracefully durdurulur

### Sorun Giderme

#### Port 80 Zaten Kullanılıyor
- XAMPP Control Panel'den Apache'yi durdurun
- Veya başka bir web sunucusunu kapatın
- Windows'ta: `netstat -ano | findstr :80` ile port kullanımını kontrol edin

#### Apache Başlamıyor
1. Console'daki hata mesajlarını kontrol edin
2. XAMPP Apache'nin çalıştığından emin olun
3. `C:\xampp\apache\logs\error.log` dosyasını kontrol edin

#### Config Hatası
- XAMPP config dosyası otomatik olarak uyarlanır
- Eğer sorun varsa, `C:\Dockline\config\httpd.conf` dosyasını kontrol edin

## Manuel Kurulum

Eğer otomatik tespit çalışmazsa:

1. XAMPP'in kurulu olduğu yolu kontrol edin
2. `src/main/services/XAMPPDetector.js` dosyasına yolu ekleyin
3. Uygulamayı yeniden başlatın

## Notlar

- XAMPP servisleri doğrudan kullanılır (kopyalama yapılmaz)
- Symbolic link oluşturulmaya çalışılır (admin yetkisi gerekebilir)
- Eğer symbolic link başarısız olursa, servisler doğrudan XAMPP yolundan çalışır


