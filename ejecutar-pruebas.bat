@echo off
title Reto - Flujo de compra Demoblaze (Playwright + Allure)
cd /d "%~dp0"

where node >nul 2>nul
if not errorlevel 1 goto :node_ok
echo [ERROR] Node.js no esta instalado. Descargalo de https://nodejs.org (version LTS).
pause
exit /b 1
:node_ok

echo ==========================================================
echo  Instalando dependencias
echo ==========================================================
call npm install
if errorlevel 1 goto :error_npm
call npx playwright install chromium
if errorlevel 1 goto :error_npm

echo.
echo ==========================================================
echo  Ejecutando los 5 tests
echo ==========================================================
call npm test
set TEST_RESULT=%ERRORLEVEL%

echo.
echo ==========================================================
echo  Generando reporte Allure
echo ==========================================================
call npm run allure:generate

echo.
if "%TEST_RESULT%"=="0" (echo  RESULTADO: todos los tests PASARON) else (echo  RESULTADO: hay tests FALLIDOS - revisa el reporte Allure)
if exist "allure-report\index.html" start "" "allure-report\index.html"
echo.
pause
exit /b 0

:error_npm
echo [ERROR] Fallo la instalacion de dependencias. Si estas en red corporativa, puede ser el proxy.
pause
exit /b 1
