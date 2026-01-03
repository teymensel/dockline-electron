@echo off
chcp 65001 >nul
echo ========================================
echo Dockline - Unpacked Dosyayi Paketle
echo ========================================
echo.

if not exist "dist\win-unpacked\Dockline.exe" (
    echo [HATA] dist\win-unpacked\Dockline.exe bulunamadi!
    echo Once build yapin: .\build-final-solution.bat
    pause
    exit /b 1
)

echo Unpacked dosya bulundu!
echo.

REM ZIP olustur
set ZIP_NAME=Dockline-Portable-1.0.0.zip
set ZIP_PATH=dist\%ZIP_NAME%

echo ZIP olusturuluyor: %ZIP_PATH%
echo.

REM PowerShell ile ZIP olustur
powershell -Command "Compress-Archive -Path 'dist\win-unpacked\*' -DestinationPath '%ZIP_PATH%' -Force"

if exist "%ZIP_PATH%" (
    for %%A in ("%ZIP_PATH%") do (
        echo [OK] ZIP olusturuldu: %ZIP_PATH% ^(%%~zA bytes^)
    )
    echo.
    echo Bu ZIP dosyasini dagitabilirsiniz.
    echo Kullanicilar ZIP'i acip Dockline.exe'yi calistirabilir.
) else (
    echo [HATA] ZIP olusturulamadi!
)

echo.
pause


