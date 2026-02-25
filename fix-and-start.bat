@echo off
echo ====================================
echo   Cleaning and Restarting App
echo ====================================

echo.
echo [1/4] Stopping all Node processes...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul

echo.
echo [2/4] Clearing npm cache...
call npm cache clean --force 2>nul

echo.
echo [3/4] Removing node_modules...
rmdir /s /q node_modules 2>nul
del /q package-lock.json 2>nul

echo.
echo [4/4] Installing dependencies...
call npm install --legacy-peer-deps

echo.
echo ====================================
echo   Done! Now run:
echo   npm run dev
echo ====================================
pause
