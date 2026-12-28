@echo off
setlocal
pushd "%~dp0"
chcp 65001 >nul
set PYTHONUTF8=1
python thuc_hanh.py --nhap --mo
if errorlevel 1 (
  echo Kiem tra Python va goi cryptography. Xem muc Thuc hanh trong index.html.
  pause
  popd
  exit /b 1
)
pause
popd
