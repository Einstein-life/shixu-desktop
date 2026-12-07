@echo off
cd /d "%~dp0"
node scripts\preview-integrated.cjs
if errorlevel 1 pause
