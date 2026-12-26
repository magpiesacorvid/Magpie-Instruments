@echo off
cd /d "%~dp0"
node generate-music-index.js
if errorlevel 1 (
  echo.
  echo Could not update the sheet music index. Make sure Node.js is installed.
  pause
  exit /b 1
)
echo.
echo Done. Upload the updated music-index.json and any changed PDF files with your website.
pause
