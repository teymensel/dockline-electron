@echo off
echo ========================================
echo Dockline Build - Code Signing Devre Disi
echo ========================================
echo.

REM Process'leri kapat
taskkill /F /IM electron.exe /T >nul 2>&1
taskkill /F /IM Dockline.exe /T >nul 2>&1

REM Cache temizle
if exist "%LOCALAPPDATA%\electron-builder" (
    rmdir /s /q "%LOCALAPPDATA%\electron-builder"
    echo Cache temizlendi
)

REM dist temizle
if exist "dist" (
    rmdir /s /q "dist"
    echo dist temizlendi
)

REM Code signing devre disi
set CSC_IDENTITY_AUTO_DISCOVERY=false
set SKIP_NOTARIZATION=true
set ELECTRON_BUILDER_ALLOW_UNRESOLVED_SIGNATURE=true
set WIN_CSC_LINK=
set CSC_LINK=

echo.
echo Build baslatiliyor...
echo.

call node build/create-installer.js
if errorlevel 1 (
    echo create-installer.js hatasi!
    pause
    exit /b 1
)

call npx --yes electron-builder --win --x64 --config.forceCodeSigning=false --config.win.sign=null

if errorlevel 1 (
    echo.
    echo ========================================
    echo Build BASARISIZ!
    echo ========================================
) else (
    echo.
    echo ========================================
    echo Build BASARILI!
    echo ========================================
    echo.
    echo Kurulum dosyasi: dist\Dockline-Setup-1.0.0.exe
)

pause


