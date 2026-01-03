# winCodeSign Sorunu Çözümü

## Sorun
Electron Builder, Windows build'lerinde otomatik olarak winCodeSign aracını indirmeye çalışıyor ve symbolic link oluştururken yetki hatası veriyor.

## Geçici Çözüm

### Seçenek 1: Unpacked Dosyayı Kullan (Önerilen)

winCodeSign hatası olsa bile, `dist\win-unpacked\Dockline.exe` dosyası oluşuyor. Bu dosyayı kullanabilirsiniz:

1. `dist\win-unpacked` klasörünü bir yere kopyalayın (örn: `C:\Dockline`)
2. `Dockline.exe` dosyasını çalıştırın
3. Uygulama çalışacaktır

### Seçenek 2: ZIP Olarak Dağıt

1. `dist\win-unpacked` klasörünü ZIP olarak sıkıştırın
2. Kullanıcılara ZIP dosyasını verin
3. Kullanıcılar ZIP'i açıp `Dockline.exe`'yi çalıştırabilir

### Seçenek 3: Yönetici Olarak Build

PowerShell'i "Run as Administrator" olarak açın ve build yapın:

```powershell
.\build-final-solution.bat
```

Yönetici yetkisi ile symbolic link oluşturulabilir.

## Kalıcı Çözüm

### Electron Builder Güncelleme

```bash
npm install electron-builder@latest --save-dev
```

### Alternatif: NSIS Manuel Kurulum

NSIS'i manuel kurup, unpacked dosyadan installer oluşturabilirsiniz.

## Not

`dist\win-unpacked\Dockline.exe` dosyası çalışıyor, bu yeterli olabilir. Installer sadece kurulum kolaylığı sağlar.


