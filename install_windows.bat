@echo off
setlocal

set SCRIPT_DIR=%~dp0
set BAT_PATH=%SCRIPT_DIR%run_host.bat
set MANIFEST_PATH=%SCRIPT_DIR%native_bridge.json

(
echo {
echo     "name": "native_bridge",
echo     "description": "Native messaging host for browser automation",
echo     "path": "%BAT_PATH:\=\\%",
echo     "type": "stdio",
echo     "allowed_extensions": ["native-bridge@example.com"]
echo }
) > "%MANIFEST_PATH%"

reg add "HKCU\Software\Mozilla\NativeMessagingHosts\native_bridge" /ve /t REG_SZ /d "%MANIFEST_PATH%" /f

if %errorlevel% equ 0 (
    echo Registration successful.
) else (
    echo Registration failed.
    exit /b 1
)

endlocal
