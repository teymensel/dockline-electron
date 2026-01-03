# Build Sorunu Çözümü

## Sorun
Electron Builder, code signing aracını indirirken symbolic link oluşturmaya çalışıyor ama yeterli yetki yok.

## Çözüm 1: Code Signing'i Devre Dışı Bırak (Önerilen)

`package.json` içinde `win` bölümüne `"sign": null` eklendi. Bu geliştirme için yeterli.

## Çözüm 2: Cache Temizle ve Yeniden Dene

```powershell
# Cache'i temizle
Remove-Item -Path "$env:LOCALAPPDATA\electron-builder\Cache\winCodeSign" -Recurse -Force

# Environment variable ile code signing'i devre dışı bırak
$env:CSC_IDENTITY_AUTO_DISCOVERY = "false"
npm run build:installer
```

## Çözüm 3: Yönetici Olarak Çalıştır

PowerShell'i "Run as Administrator" olarak açın ve:

```powershell
npm run build:installer
```

## Çözüm 4: build-fix.bat Kullan

`build-fix.bat` dosyasını çalıştırın - otomatik cache temizleme yapar.

## Not

Code signing olmadan build yapmak geliştirme için sorun değil. Production için code signing sertifikası gerekir.


