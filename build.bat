@echo off
cd /d "%~dp0"
py -3 build.py
if errorlevel 1 (pause & exit /b 1)
start "" "docs\index.html"
