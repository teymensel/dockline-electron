@echo off
echo Dockline Build - Cache Temizleme ve Build
echo ==========================================

echo.
echo Cache temizleniyor...
if exist "%LOCALAPPDATA%\electron-builder\Cache\winCodeSign" (
    rmdir /s /q "%LOCALAPPDATA%\electron-builder\Cache\winCodeSign"
    echo winCodeSign cache temizlendi
)

if exist "dist" (
    rmdir /s /q "dist"
    echo dist klasoru temizlendi
)

echo.
echo Build baslatiliyor (code signing devre disi)...
npm run build:installer

pause


