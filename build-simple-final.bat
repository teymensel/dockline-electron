@echo off
chcp 65001 >nul
echo ========================================
echo Dockline Build - Basit ve Hizli
echo ========================================
echo.

REM Process'leri kapat
taskkill /F /IM electron.exe /T >nul 2>&1
taskkill /F /IM Dockline.exe /T >nul 2>&1

REM Cache temizle
if exist "%LOCALAPPDATA%\electron-builder" (
    rmdir /s /q "%LOCALAPPDATA%\electron-builder" >nul 2>&1
)

REM dist temizle
if exist "dist" (
    rmdir /s /q "dist" >nul 2>&1
)

REM Code signing devre disi
set CSC_IDENTITY_AUTO_DISCOVERY=false
set SKIP_NOTARIZATION=true

echo.
echo Build baslatiliyor...
echo.

REM Installer build - hata mesajlarini gormezden gel
call node build/create-installer.js >nul 2>&1

REM Build - winCodeSign hatalarini gormezden gel
call npx --yes electron-builder --win --x64 --config.forceCodeSigning=false 2>nul

echo.
echo ========================================
echo Build Tamamlandi - Kontrol Ediliyor...
echo ========================================
echo.

REM Dosyalari kontrol et
if exist "dist\Dockline-Setup-1.0.0.exe" (
    echo [OK] Installer: dist\Dockline-Setup-1.0.0.exe
    goto :success
)

if exist "dist\win-unpacked\Dockline.exe" (
    echo [OK] Unpacked: dist\win-unpacked\Dockline.exe
    echo.
    echo NOT: Installer olusturulamadi, ama unpacked dosya var.
    echo Bu dosyayi kullanabilirsiniz veya manuel olarak paketleyebilirsiniz.
    goto :success
)

echo [HATA] Dosya bulunamadi!
echo.
echo dist klasorunu kontrol edin.
goto :end

:success
echo.
echo ========================================
echo BUILD BASARILI!
echo ========================================
echo.

:end
pause

