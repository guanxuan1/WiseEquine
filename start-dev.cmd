@echo off
rem ---------------------------------------------------------------------------
rem Local dev launcher for the Inner Mongolia equine portal.
rem
rem This is a thin wrapper. It only locates PowerShell and hands over to
rem start-dev.ps1, which does the real work and prints all the messages.
rem
rem Usage:
rem   start-dev.cmd                        start backend and frontend
rem   start-dev.cmd -SkipBackend           start frontend only
rem   start-dev.cmd -SkipFrontend          start backend only
rem   start-dev.cmd -BackendPort 8087      use another backend port
rem
rem Run from cmd:
rem   cd /d "D:\内蒙\智慧马场系统\智慧马产业"
rem   start-dev.cmd
rem ---------------------------------------------------------------------------

setlocal

rem The script prints Chinese messages. cmd defaults to codepage 936 (GBK) while
rem PowerShell emits UTF-8, so the text turns into mojibake. Switch this
rem console to UTF-8 before handing over. The previous codepage is restored
rem on exit.
for /f "tokens=2 delims=:" %%C in ('chcp') do set "OLD_CP=%%C"
chcp 65001 > nul

set "PS=%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe"
if not exist "%PS%" (
  echo PowerShell not found at %PS%
  echo Install or repair Windows PowerShell, then run this again.
  pause
  exit /b 1
)

rem Bypass lets the script run without changing the machine execution policy.
rem The policy override applies to this process only and is not persisted.
"%PS%" -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-dev.ps1" %*

set "CODE=%ERRORLEVEL%"

rem Restore the console codepage this window started with.
chcp %OLD_CP% > nul 2>&1

if not "%CODE%"=="0" (
  echo.
  echo Launcher exited with code %CODE%.
  pause
)

exit /b %CODE%
