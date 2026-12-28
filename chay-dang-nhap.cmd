@echo off
setlocal
pushd "%~dp0"
chcp 65001 >nul
python -X utf8 -B may_chu.py --phien --mo
if errorlevel 1 pause
popd
