@echo off
chcp 65001 >nul
echo ========================================
echo Dockline Build - FINAL COZUM
echo ========================================
echo.

REM Process'leri kapat
taskkill /F /IM electron.exe /T >nul 2>&1
taskkill /F /IM Dockline.exe /T >nul 2>&1
taskkill /F /IM 7za.exe /T >nul 2>&1

REM Tüm cache'leri temizle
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

REM Code signing TAMAMEN devre disi
set CSC_IDENTITY_AUTO_DISCOVERY=false
set SKIP_NOTARIZATION=true
set ELECTRON_BUILDER_ALLOW_UNRESOLVED_SIGNATURE=true
set WIN_CSC_LINK=
set CSC_LINK=

echo.
echo ========================================
echo 1. PACKAGING (winCodeSign hatasi gormezden gelinecek)
echo ========================================
echo.

call node build/create-installer.js
if errorlevel 1 exit /b 1

REM Sadece packaging yap (installer olusturma degil)
echo Packaging baslatiliyor (--dir parametresi ile)...
call npx --yes electron-builder --win --x64 --dir --config.forceCodeSigning=false 2>&1 | findstr /V /C:"winCodeSign" /C:"symbolic link" /C:"Cannot create" /C:"downloading" /C:"downloaded" /C:"retrying"

if not exist "dist\win-unpacked\Dockline.exe" (
    echo [HATA] Packaging basarisiz!
    pause
    exit /b 1
)

echo [OK] Packaging tamamlandi: dist\win-unpacked\Dockline.exe
echo.

REM winCodeSign cache'ini temizle
if exist "%LOCALAPPDATA%\electron-builder\Cache\winCodeSign" (
    rmdir /s /q "%LOCALAPPDATA%\electron-builder\Cache\winCodeSign" >nul 2>&1
)
if exist "%TEMP%\electron-builder-cache" (
    rmdir /s /q "%TEMP%\electron-builder-cache" >nul 2>&1
)

echo ========================================
echo 2. INSTALLER OLUSTURMA DENEMESI
echo ========================================
echo.

REM Installer oluşturmayı dene - winCodeSign hatası olsa bile devam et
echo Installer olusturuluyor...
call npx --yes electron-builder --win --x64 --config.forceCodeSigning=false 2>&1 | findstr /V /C:"winCodeSign" /C:"symbolic link" /C:"Cannot create" /C:"downloading" /C:"downloaded" /C:"retrying"

REM winCodeSign hatası olsa bile dosya oluşmuş olabilir
if exist "dist\Dockline-Setup-1.0.0.exe" (
    echo [OK] Installer olusturuldu!
    goto :success
)

REM Installer oluşturulamadıysa, unpacked dosyayı kullan
echo.
echo [UYARI] Installer olusturulamadi (winCodeSign hatasi).
echo [COZUM] dist\win-unpacked klasorunu kullanin:
echo.
echo   1. dist\win-unpacked klasorunu bir yere kopyalayin
echo   2. Dockline.exe dosyasini calistirin
echo.
echo   VEYA
echo.
echo   dist\win-unpacked klasorunu ZIP olarak sikistirin ve dagitin.
echo.

:success
echo.
echo ========================================
echo BUILD TAMAMLANDI!
echo ========================================
echo.

if exist "dist\Dockline-Setup-1.0.0.exe" (
    for %%A in ("dist\Dockline-Setup-1.0.0.exe") do (
        echo [OK] Installer: dist\Dockline-Setup-1.0.0.exe ^(%%~zA bytes^)
    )
    echo.
    echo Kurulum dosyasi hazir!
) else (
    if exist "dist\win-unpacked\Dockline.exe" (
        for %%A in ("dist\win-unpacked\Dockline.exe") do (
            echo [OK] Unpacked: dist\win-unpacked\Dockline.exe ^(%%~zA bytes^)
        )
        echo.
        echo NOT: Installer olusturulamadi, ama unpacked dosya kullanilabilir.
        echo dist\win-unpacked klasorunu kopyalayip kullanabilirsiniz.
    ) else (
        echo [HATA] Dosya bulunamadi!
    )
)

echo.
pause


