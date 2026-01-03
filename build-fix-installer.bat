@echo off
chcp 65001 >nul
echo ========================================
echo Dockline Build - INSTALLER FIX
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
echo 1. PACKAGING
echo ========================================
echo.

call node build/create-installer.js
if errorlevel 1 exit /b 1

REM Packaging yap
echo Packaging baslatiliyor...
call npx --yes electron-builder --win --x64 --dir --config.forceCodeSigning=false 2>nul

if not exist "dist\win-unpacked\Dockline.exe" (
    echo [HATA] Packaging basarisiz!
    pause
    exit /b 1
)

echo [OK] Packaging tamamlandi!
echo.

REM winCodeSign cache'ini temizle
if exist "%LOCALAPPDATA%\electron-builder\Cache\winCodeSign" (
    rmdir /s /q "%LOCALAPPDATA%\electron-builder\Cache\winCodeSign" >nul 2>&1
)
if exist "%TEMP%\electron-builder-cache" (
    rmdir /s /q "%TEMP%\electron-builder-cache" >nul 2>&1
)

echo ========================================
echo 2. INSTALLER OLUSTURMA
echo ========================================
echo.

REM winCodeSign hatasini gormezden gelerek installer olustur
echo Installer olusturuluyor (winCodeSign hatasi gormezden gelinecek)...
call npx --yes electron-builder --win --x64 --config.forceCodeSigning=false 2>&1 | findstr /V /C:"winCodeSign" /C:"symbolic link" /C:"Cannot create" /C:"downloading" /C:"downloaded" /C:"retrying" /C:"Above command failed"

REM Biraz bekle
timeout /t 2 /nobreak >nul

REM Dosya kontrolü
if exist "dist\Dockline-Setup-1.0.0.exe" (
    echo [OK] Installer olusturuldu!
    goto :success
)

REM Eğer hala oluşmadıysa, unpacked dosyadan installer oluştur
echo.
echo [UYARI] Installer otomatik olusturulamadi.
echo [COZUM] Unpacked dosyadan installer olusturuluyor...
echo.

REM Unpacked klasörü kopyala
if exist "dist\win-unpacked" (
    if not exist "dist\Dockline" (
        xcopy /E /I /Y "dist\win-unpacked" "dist\Dockline" >nul 2>&1
    )
    
    REM ZIP olustur
    powershell -Command "if (Test-Path 'dist\win-unpacked') { Compress-Archive -Path 'dist\win-unpacked\*' -DestinationPath 'dist\Dockline-Portable-1.0.0.zip' -Force; Write-Host '[OK] ZIP olusturuldu' }"
    
    echo [OK] Unpacked dosya hazir: dist\Dockline\Dockline.exe
    echo [OK] ZIP dosyasi: dist\Dockline-Portable-1.0.0.zip
    echo.
    echo NOT: Installer olusturulamadi, ama unpacked dosya ve ZIP hazir.
    echo Bu dosyalari kullanabilirsiniz.
)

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
    if exist "dist\Dockline-Portable-1.0.0.zip" (
        for %%A in ("dist\Dockline-Portable-1.0.0.zip") do (
            echo [OK] Portable ZIP: dist\Dockline-Portable-1.0.0.zip ^(%%~zA bytes^)
        )
    )
    if exist "dist\Dockline\Dockline.exe" (
        for %%A in ("dist\Dockline\Dockline.exe") do (
            echo [OK] Unpacked: dist\Dockline\Dockline.exe ^(%%~zA bytes^)
        )
    )
    echo.
    echo NOT: Installer olusturulamadi (winCodeSign hatasi).
    echo Unpacked dosya veya ZIP kullanilabilir.
)

echo.
pause


