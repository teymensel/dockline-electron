# Dockline Başlatma Rehberi

## Uygulama Açılmıyorsa

### Yöntem 1: Batch Dosyası ile (Önerilen)
1. `start.bat` dosyasına çift tıklayın
2. Veya terminal'de:
   ```bash
   start.bat
   ```

### Yöntem 2: NPM ile
Terminal'de (PowerShell veya CMD):
```bash
cd c:\dock1line
npm run dev
```

### Yöntem 3: Doğrudan Electron
```bash
cd c:\dock1line
npx electron .
```

### Yöntem 4: Test Script ile
Electron'un çalışıp çalışmadığını test edin:
```bash
cd c:\dock1line
node test-electron.js
```

## Sorun Giderme

### Electron Kurulu Değilse
```bash
npm install
```

### Hata Mesajları Görüyorsanız
1. Terminal'deki hata mesajlarını okuyun
2. `src/main/main.js` dosyasında syntax hatası olabilir
3. Bağımlılıklar eksik olabilir: `npm install`

### Window Açılmıyor Ama Process Çalışıyor
- Task Manager'da `electron.exe` veya `Dockline.exe` process'i var mı kontrol edin
- Varsa, process'i sonlandırıp tekrar deneyin

### Mavi Ekran Görüyorsanız
- F12 basın (DevTools)
- Console sekmesinde hataları kontrol edin
- Network sekmesinde dosyaların yüklendiğini kontrol edin

## Hızlı Test

En basit test:
```bash
cd c:\dock1line
node -e "console.log('Node.js OK'); require('electron'); console.log('Electron OK');"
```

Eğer bu çalışıyorsa, Electron kurulu demektir.

## Manuel Başlatma

Eğer hiçbir şey işe yaramazsa:

1. Windows Explorer'da `c:\dock1line` klasörüne gidin
2. `start.bat` dosyasına sağ tıklayın
3. "Run as administrator" seçin


