@echo off
chcp 65001 >nul
echo ========================================
echo Dockline Build - Installer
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

REM Code signing devre disi
set CSC_IDENTITY_AUTO_DISCOVERY=false
set SKIP_NOTARIZATION=true
set ELECTRON_BUILDER_ALLOW_UNRESOLVED_SIGNATURE=true
set WIN_CSC_LINK=
set CSC_LINK=

echo Build baslatiliyor...
echo.

REM Build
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
    echo [HATA] Build BASARISIZ!
    echo ========================================
    pause
    exit /b 1
)

echo.
echo ========================================
echo [BASARILI] Build tamamlandi!
echo ========================================
echo.

if exist "dist\Dockline-Setup-1.0.0.exe" (
    for %%A in ("dist\Dockline-Setup-1.0.0.exe") do (
        echo Kurulum dosyasi: dist\Dockline-Setup-1.0.0.exe ^(%%~zA bytes^)
    )
) else (
    echo [HATA] Kurulum dosyasi bulunamadi!
)

echo.
pause

