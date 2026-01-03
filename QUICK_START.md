# Dockline Hızlı Başlangıç

## Sorun Giderme - Mavi Ekran

Eğer uygulama açıldığında mavi ekran görüyorsanız:

### 1. Bağımlılıkları Yükleyin

```bash
npm install
```

### 2. DevTools'u Açın

Uygulamayı çalıştırırken DevTools otomatik açılacak. Eğer açılmazsa:

```bash
npm run dev
```

Bu komut `--dev` flag'i ile çalıştırır ve DevTools'u açar.

### 3. Konsolu Kontrol Edin

DevTools'da Console sekmesinde hataları kontrol edin. Olası sorunlar:

- **electronAPI not found**: Preload script yüklenmemiş
- **Failed to load**: HTML dosyası bulunamıyor
- **Service manager not initialized**: Servisler henüz hazır değil

### 4. Dosya Yollarını Kontrol Edin

Uygulama şu dizinleri arar:
- `src/renderer/index.html`
- `src/renderer/styles/main.css`
- `src/renderer/js/*.js`
- `src/main/preload.js`

### 5. Manuel Test

```bash
# Terminal'de çalıştırın
npm start
```

Eğer hala mavi ekran görüyorsanız:

1. **Console'u açın** (F12 veya Ctrl+Shift+I)
2. **Hata mesajlarını kontrol edin**
3. **Network sekmesinde** dosyaların yüklendiğini kontrol edin

### 6. Yaygın Hatalar ve Çözümleri

#### "Cannot find module"
```bash
npm install
```

#### "electronAPI is undefined"
- Preload script yüklenmemiş olabilir
- `src/main/preload.js` dosyasının varlığını kontrol edin

#### "Failed to load resource"
- CSS/JS dosya yolları yanlış olabilir
- `src/renderer/` klasöründeki dosyaları kontrol edin

### 7. Temiz Kurulum

Eğer hiçbir şey işe yaramazsa:

```bash
# node_modules'ı sil
rm -rf node_modules
# veya Windows'ta
rmdir /s node_modules

# package-lock.json'ı sil
rm package-lock.json

# Yeniden yükle
npm install

# Çalıştır
npm run dev
```

## Test Etme

Uygulama açıldığında görmeniz gerekenler:

1. ✅ Koyu mavi arka plan
2. ✅ Sol tarafta Services paneli
3. ✅ Sağ tarafta Console
4. ✅ Üstte navigation menüsü
5. ✅ Alt kısımda status bar

Eğer bunlar görünmüyorsa, Console'daki hata mesajlarını paylaşın.



