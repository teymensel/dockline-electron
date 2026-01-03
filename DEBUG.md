# Debug Rehberi

## Konsol Çıktısı Analizi

Konsolda şunları görüyorsunuz:

### ✅ Başarılı İşlemler:
- `Electron app ready, creating window...` - Electron başladı
- `Found HTML file at: C:\dock1line\src\renderer\index.html` - HTML bulundu
- `DOM ready` - DOM yüklendi
- `Web contents finished loading` - Sayfa yüklendi
- `Services initialized successfully` - Servisler hazır

### ⚠️ Beklenen Hatalar (Normal):
- `Apache binary not found` - Apache henüz kurulmamış (normal)
- `MySQL error: ENOENT` - MySQL henüz kurulmamış (normal)
- `Redis error: ENOENT` - Redis henüz kurulmamış (normal)

### 🔍 Kontrol Edilmesi Gerekenler:

1. **Renderer Console'u Açın:**
   - Electron penceresinde `F12` veya `Ctrl+Shift+I` basın
   - Console sekmesine bakın
   - Şu mesajları görmelisiniz:
     - `HTML loaded, checking electronAPI...`
     - `DOM Content Loaded`
     - `✅ electronAPI available: ...`

2. **Eğer electronAPI görünmüyorsa:**
   - Preload script yüklenmemiş olabilir
   - `src/main/preload.js` dosyasını kontrol edin

3. **Eğer CSS yüklenmiyorsa:**
   - Network sekmesinde `main.css` dosyasını kontrol edin
   - 404 hatası varsa path sorunu var

## Hızlı Test

1. Electron penceresini açın
2. `F12` basın (DevTools)
3. Console sekmesine bakın
4. Şu komutu yazın:
   ```javascript
   console.log(window.electronAPI)
   ```
5. Eğer `undefined` görüyorsanız, preload script çalışmıyor

## Çözüm

Eğer hala mavi ekran görüyorsanız:

1. **Test sayfasını deneyin:**
   - `src/renderer/test.html` dosyası var
   - Bu sayfa electronAPI'yi test eder

2. **Manuel test:**
   ```bash
   npm run dev
   ```
   Sonra Electron penceresinde `Ctrl+R` (refresh)

3. **Cache temizle:**
   - `%APPDATA%\Dockline` klasörünü silin
   - Tekrar çalıştırın



