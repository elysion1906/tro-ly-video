@echo off
chcp 65001 >nul
setlocal

set "NO_PAUSE=0"
if /I "%~1"=="--yes" set "NO_PAUSE=1"
if /I "%~1"=="-y" set "NO_PAUSE=1"
if /I "%~1"=="--non-interactive" set "NO_PAUSE=1"
if "%CI%"=="1" set "NO_PAUSE=1"

echo === CAI DAT PLUGIN TRO LY DUNG VIDEO (v3.0) ===
where node >nul 2>nul
if errorlevel 1 (
  echo [LOI] May chua cai Node.js ^(>= 20^). Vui long tai tai https://nodejs.org roi chay lai.
  if "%NO_PAUSE%"=="0" pause
  exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do set NODE_VER=%%i
echo Da tim thay Node.js %NODE_VER%

set "SRC=%~dp0"
if "%SRC:~-1%"=="\" set "SRC=%SRC:~0,-1%"
set "DEST=%USERPROFILE%\.gemini\config\plugins\tro-ly-dung-video"

echo [1/3] Sao chep ma nguon plugin vao: "%DEST%"
if not exist "%USERPROFILE%\.gemini\config\plugins" mkdir "%USERPROFILE%\.gemini\config\plugins"
robocopy "%SRC%" "%DEST%" /E /XD .git node_modules __pycache__ /XF *.pyc *.log >nul
if errorlevel 8 (
  echo [LOI] Khong the sao chep thu muc plugin.
  if "%NO_PAUSE%"=="0" pause
  exit /b 1
)

echo [2/3] Cai dat thu vien Node.js (ffmpeg-static, puppeteer-core, ...)...
pushd "%DEST%"
call npm install --omit=dev
if errorlevel 1 (
  echo [LOI] Cai dat npm that bai. Hay kiem tra ket noi mang.
  popd
  if "%NO_PAUSE%"=="0" pause
  exit /b 1
)

echo [3/3] Kiem tra cu phap may chu MCP...
node --check server\index.mjs
popd

echo.
echo === HOAN TAT! ===
echo Hay mo Antigravity -^> muc Plugins -^> bat "Tro Ly Dung Video" de su dung ngay.
if "%NO_PAUSE%"=="0" pause
