@echo off
chcp 65001 >nul
echo ========================================
echo Dockline Build - Installer ve Portable
echo ========================================
echo.

REM Process'leri kapat
echo Calisan process'ler kapatiliyor...
taskkill /F /IM electron.exe /T >nul 2>&1
taskkill /F /IM Dockline.exe /T >nul 2>&1
taskkill /F /IM node.exe /T >nul 2>&1
echo Process'ler kapatildi.
echo.

REM Cache temizle
echo Cache temizleniyor...
if exist "%LOCALAPPDATA%\electron-builder" (
    rmdir /s /q "%LOCALAPPDATA%\electron-builder" >nul 2>&1
    echo Cache temizlendi.
) else (
    echo Cache zaten temiz.
)
echo.

REM dist temizle
echo dist klasoru temizleniyor...
if exist "dist" (
    rmdir /s /q "dist" >nul 2>&1
    echo dist temizlendi.
) else (
    echo dist zaten yok.
)
echo.

REM Code signing devre disi - TAMAMEN
set CSC_IDENTITY_AUTO_DISCOVERY=false
set SKIP_NOTARIZATION=true
set ELECTRON_BUILDER_ALLOW_UNRESOLVED_SIGNATURE=true
set WIN_CSC_LINK=
set CSC_LINK=
set CSC_KEY_PASSWORD=
set WIN_CSC_KEY_PASSWORD=
set ELECTRON_BUILDER_CACHE=%TEMP%\electron-builder-cache

echo ========================================
echo 1. INSTALLER BUILD BASLATILIYOR
echo ========================================
echo.

REM Installer build
call node build/create-installer.js
if errorlevel 1 (
    echo [HATA] create-installer.js basarisiz!
    pause
    exit /b 1
)

call npx --yes electron-builder --win --x64 --config.forceCodeSigning=false
if errorlevel 1 (
    echo.
    echo ========================================
    echo [HATA] Installer build BASARISIZ!
    echo ========================================
    pause
    exit /b 1
)

echo.
echo ========================================
echo [BASARILI] Installer build tamamlandi!
echo ========================================
echo.

REM Portable build
echo ========================================
echo 2. PORTABLE BUILD BASLATILIYOR
echo ========================================
echo.

call npx --yes electron-builder --win portable --x64 --config.forceCodeSigning=false
if errorlevel 1 (
    echo.
    echo ========================================
    echo [UYARI] Portable build basarisiz!
    echo ========================================
    echo Installer build basarili, devam ediliyor...
    echo.
) else (
    echo.
    echo ========================================
    echo [BASARILI] Portable build tamamlandi!
    echo ========================================
    echo.
)

REM Sonuc goster
echo ========================================
echo BUILD TAMAMLANDI!
echo ========================================
echo.

if exist "dist\Dockline-Setup-1.0.0.exe" (
    for %%A in ("dist\Dockline-Setup-1.0.0.exe") do (
        echo [OK] Installer: dist\Dockline-Setup-1.0.0.exe ^(%%~zA bytes^)
    )
) else (
    echo [HATA] Installer dosyasi bulunamadi!
)

if exist "dist\Dockline-Portable-1.0.0.exe" (
    for %%A in ("dist\Dockline-Portable-1.0.0.exe") do (
        echo [OK] Portable: dist\Dockline-Portable-1.0.0.exe ^(%%~zA bytes^)
    )
) else (
    echo [UYARI] Portable dosyasi bulunamadi!
)

echo.
echo ========================================
echo Dosyalar dist klasorunde!
echo ========================================
echo.

pause

