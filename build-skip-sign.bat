@echo off
chcp 65001 >nul
echo ========================================
echo Dockline Build - Code Signing ATLANIYOR
echo ========================================
echo.

REM Process'leri kapat
taskkill /F /IM electron.exe /T >nul 2>&1
taskkill /F /IM Dockline.exe /T >nul 2>&1
taskkill /F /IM node.exe /T >nul 2>&1

REM winCodeSign cache'ini sil
if exist "%LOCALAPPDATA%\electron-builder\Cache\winCodeSign" (
    rmdir /s /q "%LOCALAPPDATA%\electron-builder\Cache\winCodeSign" >nul 2>&1
    echo winCodeSign cache silindi.
)

REM Tüm cache'i sil
if exist "%LOCALAPPDATA%\electron-builder" (
    rmdir /s /q "%LOCALAPPDATA%\electron-builder" >nul 2>&1
    echo Tum cache silindi.
)

REM dist temizle
if exist "dist" (
    rmdir /s /q "dist" >nul 2>&1
)

REM Code signing TAMAMEN devre disi
set CSC_IDENTITY_AUTO_DISCOVERY=false
set SKIP_NOTARIZATION=true
set ELECTRON_BUILDER_ALLOW_UNRESOLVED_SIGNATURE=true
set WIN_CSC_LINK=
set CSC_LINK=
set CSC_KEY_PASSWORD=
set WIN_CSC_KEY_PASSWORD=

echo.
echo Build baslatiliyor (code signing ATLANIYOR)...
echo.

REM Installer build - winCodeSign indirmesini engelle
call node build/create-installer.js
if errorlevel 1 exit /b 1

REM winCodeSign indirmesini engellemek için özel parametreler
call npx --yes electron-builder --win --x64 ^
  --config.forceCodeSigning=false ^
  --config.win.sign=null ^
  --config.win.publisherName=null ^
  --config.win.certificateFile=null ^
  --config.win.certificatePassword=null ^
  2>&1 | findstr /V /C:"winCodeSign" /C:"downloading" /C:"downloaded"

if errorlevel 1 (
    echo.
    echo [HATA] Installer build basarisiz!
    pause
    exit /b 1
)

echo.
echo [BASARILI] Installer build tamamlandi!
echo.

REM Portable build
call npx --yes electron-builder --win portable --x64 ^
  --config.forceCodeSigning=false ^
  --config.win.sign=null ^
  --config.win.publisherName=null ^
  --config.win.certificateFile=null ^
  2>&1 | findstr /V /C:"winCodeSign" /C:"downloading" /C:"downloaded"

if errorlevel 1 (
    echo [UYARI] Portable build basarisiz, devam ediliyor...
) else (
    echo [BASARILI] Portable build tamamlandi!
)

echo.
echo ========================================
echo BUILD TAMAMLANDI!
echo ========================================
echo.

if exist "dist\Dockline-Setup-1.0.0.exe" (
    echo [OK] Installer: dist\Dockline-Setup-1.0.0.exe
) else (
    echo [HATA] Installer bulunamadi!
)

if exist "dist\Dockline-Portable-1.0.0.exe" (
    echo [OK] Portable: dist\Dockline-Portable-1.0.0.exe
) else (
    echo [UYARI] Portable bulunamadi!
)

echo.
pause


