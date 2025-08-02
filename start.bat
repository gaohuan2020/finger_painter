@echo off
chcp 65001 >nul
title 手部追踪画图应用

echo.
echo ========================================
echo    🎨 手部追踪画图应用
echo ========================================
echo.

REM 检查Python是否安装
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ 错误：未找到Python，请先安装Python 3.7+
    echo 下载地址：https://www.python.org/downloads/
    pause
    exit /b 1
)

echo ✅ Python已安装
echo.

REM 检查是否存在虚拟环境
if exist "venv\Scripts\activate.bat" (
    echo 🔧 激活虚拟环境...
    call venv\Scripts\activate.bat
) else (
    echo 📦 创建虚拟环境...
    python -m venv venv
    call venv\Scripts\activate.bat
    echo 📦 安装依赖包...
    pip install -r requirements.txt
)

echo.
echo 🚀 启动应用...
echo 📱 应用将在浏览器中打开：http://localhost:5000
echo 🛑 按 Ctrl+C 停止应用
echo.

python run.py

pause 