@echo off
chcp 65001 >nul
echo ========================================
echo Dockline Build - FINAL (Code Signing YOK)
echo ========================================
echo.

REM Process'leri kapat
taskkill /F /IM electron.exe /T >nul 2>&1
taskkill /F /IM Dockline.exe /T >nul 2>&1
taskkill /F /IM node.exe /T >nul 2>&1
taskkill /F /IM 7za.exe /T >nul 2>&1

REM winCodeSign cache'ini SUREKLI sil
:clean_cache
if exist "%LOCALAPPDATA%\electron-builder\Cache\winCodeSign" (
    rmdir /s /q "%LOCALAPPDATA%\electron-builder\Cache\winCodeSign" >nul 2>&1
)
if exist "%LOCALAPPDATA%\electron-builder" (
    rmdir /s /q "%LOCALAPPDATA%\electron-builder" >nul 2>&1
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
set ELECTRON_BUILDER_CACHE=%TEMP%\electron-builder-cache

echo.
echo ========================================
echo 1. INSTALLER BUILD
echo ========================================
echo.

call node build/create-installer.js
if errorlevel 1 (
    echo [HATA] create-installer.js basarisiz!
    pause
    exit /b 1
)

REM winCodeSign indirmesini engellemek için özel komut
echo Build baslatiliyor (code signing ATLANIYOR)...
call npx --yes electron-builder --win --x64 --config.forceCodeSigning=false

REM winCodeSign cache'ini tekrar temizle (build sırasında oluşmuş olabilir)
if exist "%LOCALAPPDATA%\electron-builder\Cache\winCodeSign" (
    rmdir /s /q "%LOCALAPPDATA%\electron-builder\Cache\winCodeSign" >nul 2>&1
)

if errorlevel 1 (
    echo.
    echo [HATA] Installer build basarisiz!
    echo.
    echo NOT: Code signing hatasi olabilir, ama build devam ediyor...
    echo dist klasorunu kontrol edin.
    echo.
) else (
    echo.
    echo [BASARILI] Installer build tamamlandi!
    echo.
)

REM Portable build
echo ========================================
echo 2. PORTABLE BUILD
echo ========================================
echo.

call npx --yes electron-builder --win portable --x64 --config.forceCodeSigning=false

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
    for %%A in ("dist\Dockline-Setup-1.0.0.exe") do (
        echo [OK] Installer: dist\Dockline-Setup-1.0.0.exe ^(%%~zA bytes^)
    )
) else (
    echo [HATA] Installer bulunamadi!
    echo.
    echo NOT: dist\win-unpacked klasorunu kontrol edin.
    echo Electron uygulamasi orada olabilir.
)

if exist "dist\Dockline-Portable-1.0.0.exe" (
    for %%A in ("dist\Dockline-Portable-1.0.0.exe") do (
        echo [OK] Portable: dist\Dockline-Portable-1.0.0.exe ^(%%~zA bytes^)
    )
) else (
    echo [UYARI] Portable bulunamadi!
)

echo.
echo ========================================
echo Dosyalar dist klasorunde!
echo ========================================
echo.

pause

