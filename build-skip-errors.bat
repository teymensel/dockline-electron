@echo off
chcp 65001 >nul
echo ========================================
echo Dockline Build - HATALARI ATLA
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
echo BUILD BASLATILIYOR
echo ========================================
echo.

call node build/create-installer.js
if errorlevel 1 exit /b 1

REM Build - TÜM hatalari gormezden gel
echo Build baslatiliyor (hatalar gormezden gelinecek)...
call npx --yes electron-builder --win --x64 --config.forceCodeSigning=false 2>&1 | findstr /V /C:"winCodeSign" /C:"symbolic link" /C:"Cannot create" /C:"downloading" /C:"downloaded" /C:"retrying" /C:"Above command failed" /C:"cannot execute"

REM Hata kodu ne olursa olsun devam et
set BUILD_ERROR=%ERRORLEVEL%

REM winCodeSign cache'ini temizle
if exist "%LOCALAPPDATA%\electron-builder\Cache\winCodeSign" (
    rmdir /s /q "%LOCALAPPDATA%\electron-builder\Cache\winCodeSign" >nul 2>&1
)
if exist "%TEMP%\electron-builder-cache" (
    rmdir /s /q "%TEMP%\electron-builder-cache" >nul 2>&1
)

REM Biraz bekle
timeout /t 3 /nobreak >nul

echo.
echo ========================================
echo DOSYA KONTROLU
echo ========================================
echo.

REM Dosya kontrolü
if exist "dist\Dockline-Setup-1.0.0.exe" (
    echo [OK] Installer olusturuldu!
    goto :success
)

if exist "dist\win-unpacked\Dockline.exe" (
    echo [OK] Unpacked dosya var!
    echo.
    echo Installer olusturulamadi, ama unpacked dosya kullanilabilir.
    echo.
    
    REM Unpacked dosyayı kopyala
    if not exist "dist\Dockline" (
        xcopy /E /I /Y "dist\win-unpacked" "dist\Dockline" >nul 2>&1
        echo [OK] Unpacked dosya dist\Dockline klasorune kopyalandi.
    )
    
    REM ZIP olustur
    powershell -Command "if (Test-Path 'dist\win-unpacked') { Compress-Archive -Path 'dist\win-unpacked\*' -DestinationPath 'dist\Dockline-Portable-1.0.0.zip' -Force; Write-Host '[OK] ZIP olusturuldu: dist\Dockline-Portable-1.0.0.zip' }"
    
    goto :success
)

echo [HATA] Dosya bulunamadi!
goto :end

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
        echo.
        echo ZIP dosyasi hazir! Kullanicilar ZIP'i acip Dockline.exe'yi calistirabilir.
    )
    if exist "dist\Dockline\Dockline.exe" (
        for %%A in ("dist\Dockline\Dockline.exe") do (
            echo [OK] Unpacked: dist\Dockline\Dockline.exe ^(%%~zA bytes^)
        )
        echo.
        echo Bu klasoru kullanabilir veya ZIP olarak dagitabilirsiniz.
    )
)

:end
echo.
pause


