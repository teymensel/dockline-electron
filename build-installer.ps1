# Dockline Kurulum Dosyası Oluşturma Script'i
# Code signing sorununu çözer

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Dockline Kurulum Dosyasi Olusturuluyor" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Çalışan Electron process'lerini kapat
Write-Host "Calisan Electron process'leri kontrol ediliyor..." -ForegroundColor Yellow
$electronProcesses = Get-Process | Where-Object {$_.ProcessName -like "*electron*" -or $_.ProcessName -like "*Dockline*"} -ErrorAction SilentlyContinue
if ($electronProcesses) {
    Write-Host "Electron process'leri kapatiliyor..." -ForegroundColor Yellow
    $electronProcesses | Stop-Process -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
    Write-Host "Process'ler kapatildi." -ForegroundColor Green
} else {
    Write-Host "Calisan process yok." -ForegroundColor Green
}

# dist klasörünü temizle
if (Test-Path "dist") {
    Write-Host "dist klasoru temizleniyor..." -ForegroundColor Yellow
    Remove-Item -Path "dist" -Recurse -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
    Write-Host "dist klasoru temizlendi." -ForegroundColor Green
}

# Tüm electron-builder cache'ini temizle
$cachePath = "$env:LOCALAPPDATA\electron-builder\Cache"
if (Test-Path $cachePath) {
    Write-Host "Tum electron-builder cache temizleniyor..." -ForegroundColor Yellow
    Remove-Item -Path $cachePath -Recurse -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 1
    Write-Host "Cache temizlendi." -ForegroundColor Green
}

# Code signing'i tamamen devre dışı bırak
$env:CSC_IDENTITY_AUTO_DISCOVERY = "false"
$env:SKIP_NOTARIZATION = "true"
$env:ELECTRON_BUILDER_ALLOW_UNRESOLVED_SIGNATURE = "true"
$env:WIN_CSC_LINK = ""
$env:CSC_LINK = ""

Write-Host ""
Write-Host "Build baslatiliyor (code signing devre disi)..." -ForegroundColor Yellow
Write-Host ""

# Build çalıştır - code signing olmadan
$env:CSC_IDENTITY_AUTO_DISCOVERY = "false"
$env:SKIP_NOTARIZATION = "true"
$env:ELECTRON_BUILDER_ALLOW_UNRESOLVED_SIGNATURE = "true"
$env:WIN_CSC_LINK = ""
$env:CSC_LINK = ""
$env:ELECTRON_SKIP_BINARY_DOWNLOAD = "false"

# Doğrudan electron-builder komutunu çalıştır (npm script yerine)
node build/create-installer.js
if ($LASTEXITCODE -ne 0) {
    Write-Host "create-installer.js hatasi!" -ForegroundColor Red
    exit 1
}

# Code signing'i tamamen atla
npx --yes electron-builder --win --x64 --config.forceCodeSigning=false --config.win.sign=null --config.win.certificateFile=null

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "Build BASARILI!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Kurulum dosyasi: dist\Dockline-Setup-1.0.0.exe" -ForegroundColor Cyan
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "Build BASARISIZ!" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
    Write-Host ""
    Write-Host "Lutfen hata mesajlarini kontrol edin." -ForegroundColor Yellow
    Write-Host ""
}

Read-Host "Devam etmek icin Enter'a basin"

