@echo off
setlocal
pushd "%~dp0"
chcp 65001 >nul
python -X utf8 may_chu.py --mo
if errorlevel 1 pause
popd
