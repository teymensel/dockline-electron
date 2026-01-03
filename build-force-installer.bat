@echo off
chcp 65001 >nul
echo ========================================
echo Dockline Build - FORCE INSTALLER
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

REM Sadece packaging yap (installer olusturma degil)
echo Packaging baslatiliyor...
call npx --yes electron-builder --win --x64 --dir --config.forceCodeSigning=false >nul 2>&1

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
echo 2. INSTALLER OLUSTURMA (winCodeSign hatasi gormezden gelinecek)
echo ========================================
echo.

REM winCodeSign hatasini gormezden gelerek installer olustur
echo Installer olusturuluyor...
call npx --yes electron-builder --win --x64 --config.forceCodeSigning=false 2>nul

REM Hata olsa bile dosya olusmus olabilir
if exist "dist\Dockline-Setup-1.0.0.exe" (
    echo [OK] Installer olusturuldu!
    goto :success
)

REM Eger installer olusmadiysa, unpacked dosyadan manuel installer olustur
echo.
echo [UYARI] Installer otomatik olusturulamadi.
echo [COZUM] Unpacked dosyadan installer olusturuluyor...
echo.

REM NSIS kullanarak manuel installer olustur (eğer NSIS yüklüyse)
where nsis >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo NSIS bulundu, installer olusturuluyor...
    REM NSIS script'i oluştur ve çalıştır
    goto :nsis_installer
) else (
    echo NSIS bulunamadi.
    echo ZIP olusturuluyor...
    goto :zip_package
)

:nsis_installer
REM NSIS installer oluştur (basit bir script)
echo NSIS installer olusturuluyor...
REM Bu kısım NSIS script'i gerektirir, şimdilik ZIP yapıyoruz
goto :zip_package

:zip_package
REM ZIP olustur
powershell -Command "if (Test-Path 'dist\win-unpacked') { Compress-Archive -Path 'dist\win-unpacked\*' -DestinationPath 'dist\Dockline-Portable-1.0.0.zip' -Force; Write-Host '[OK] ZIP olusturuldu' }"

REM Unpacked klasörü kopyala ve Dockline klasörü olarak yeniden adlandır
if exist "dist\win-unpacked" (
    xcopy /E /I /Y "dist\win-unpacked" "dist\Dockline" >nul 2>&1
    echo [OK] Unpacked dosya dist\Dockline klasorune kopyalandi.
    echo Bu klasoru kullanabilir veya ZIP olarak dagitabilirsiniz.
)

goto :success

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
    ) else if exist "dist\Dockline\Dockline.exe" (
        echo [OK] Unpacked: dist\Dockline\Dockline.exe
        echo.
        echo Bu klasoru kullanabilir veya ZIP olarak dagitabilirsiniz.
    ) else (
        echo [HATA] Dosya bulunamadi!
    )
)

echo.
pause


