@echo off
chcp 65001 >nul
set "PORT=8765"
set "APP_DIR=%~dp0"
set "PY=C:\Users\z1317\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"

if not exist "%PY%" (
  set "PY=python"
)

for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "$ip=(Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.IPAddress -notmatch '^(127|169\.254)\.' -and $_.PrefixOrigin -ne 'WellKnown'} | Select-Object -First 1 -ExpandProperty IPAddress); if($ip){$ip}else{'127.0.0.1'}"`) do set "IP=%%i"

start "ZSB Recitation Server" /min "%PY%" -m http.server %PORT% --bind 0.0.0.0 --directory "%APP_DIR%"

echo.
echo iPhone Safari open:
echo http://%IP%:%PORT%/index.html
echo.
echo Then tap Share, choose Add to Home Screen.
echo Keep this computer awake and on the same Wi-Fi.
echo.
pause
