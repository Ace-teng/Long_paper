@echo off
chcp 65001 >nul
title 长纸条 - 启动服务
color 0A

echo ========================================
echo           长纸条 - 启动服务
echo ========================================
echo.

:: 检查 Node.js 是否安装
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Node.js，请先安装 Node.js
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)

echo [1/3] 检查依赖...
echo.

:: 检查后端依赖
if not exist "backend\node_modules" (
    echo [后端] 正在安装依赖...
    cd backend
    call npm install
    cd ..
)

:: 检查前端依赖
if not exist "frontend\node_modules" (
    echo [前端] 正在安装依赖...
    cd frontend
    call npm install
    cd ..
)

echo.
echo [2/3] 启动后端服务...
start "长纸条-后端" cmd /k "cd /d %~dp0backend && npm run dev"

:: 等待后端启动
timeout /t 3 /nobreak >nul

echo.
echo [3/3] 启动前端服务...
start "长纸条-前端" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ========================================
echo           启动完成！
echo ========================================
echo.
echo 后端服务: http://localhost:5000
echo 前端服务: http://localhost:3000
echo.
echo 浏览器将自动打开前端页面...
echo.
echo 提示: 关闭此窗口不会停止服务
echo       要停止服务，请关闭对应的命令行窗口
echo.

:: 等待一下让服务启动
timeout /t 5 /nobreak >nul

:: 自动打开浏览器
start http://localhost:3000

echo.
echo 按任意键退出此窗口（服务将继续运行）...
pause >nul

