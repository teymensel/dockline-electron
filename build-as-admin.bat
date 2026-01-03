@echo off
chcp 65001 >nul
echo ========================================
echo Dockline Build - Yonetici Yetkisi ile
echo ========================================
echo.
echo NOT: Bu script yonetici yetkisi gerektirir.
echo PowerShell'i "Run as Administrator" olarak acin.
echo.
pause

REM Process'leri kapat
taskkill /F /IM electron.exe /T >nul 2>&1
taskkill /F /IM Dockline.exe /T >nul 2>&1

REM Cache temizle
if exist "%LOCALAPPDATA%\electron-builder" (
    rmdir /s /q "%LOCALAPPDATA%\electron-builder" >nul 2>&1
)
if exist "%TEMP%\electron-builder-cache" (
    rmdir /s /q "%TEMP%\electron-builder-cache" >nul 2>&1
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

call node build/create-installer.js
if errorlevel 1 exit /b 1

REM Yonetici yetkisi ile build - symbolic link olusturulabilir
call npx --yes electron-builder --win --x64 --config.forceCodeSigning=false

if errorlevel 1 (
    echo.
    echo [HATA] Build basarisiz!
    pause
    exit /b 1
)

echo.
echo ========================================
echo BUILD BASARILI!
echo ========================================
echo.

if exist "dist\Dockline-Setup-1.0.0.exe" (
    for %%A in ("dist\Dockline-Setup-1.0.0.exe") do (
        echo [OK] Installer: dist\Dockline-Setup-1.0.0.exe ^(%%~zA bytes^)
    )
) else (
    echo [HATA] Installer bulunamadi!
)

echo.
pause


