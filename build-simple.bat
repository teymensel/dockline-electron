@echo off
echo ========================================
echo Dockline Kurulum Dosyasi Olusturuluyor
echo ========================================
echo.

REM Cache temizle
if exist "%LOCALAPPDATA%\electron-builder\Cache\winCodeSign" (
    echo Cache temizleniyor...
    rmdir /s /q "%LOCALAPPDATA%\electron-builder\Cache\winCodeSign"
)

REM Code signing'i devre disi birak
set CSC_IDENTITY_AUTO_DISCOVERY=false
set SKIP_NOTARIZATION=true

echo.
echo Build baslatiliyor...
echo.

call npm run build:installer

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo Build BASARILI!
    echo ========================================
    echo.
    echo Kurulum dosyasi: dist\Dockline-Setup-1.0.0.exe
    echo.
) else (
    echo.
    echo ========================================
    echo Build BASARISIZ!
    echo ========================================
    echo.
    echo Lutfen hata mesajlarini kontrol edin.
    echo.
)

pause


