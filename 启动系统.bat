@echo off
chcp 65001 >nul
echo ======================================
echo   客户信用评估系统
echo   Customer Credit Evaluation System
echo ======================================
echo.
echo 正在启动开发服务器...
echo.
cd /d C:\Users\VMIP-241740\Desktop\customer-credit-system
npm run dev
pause
