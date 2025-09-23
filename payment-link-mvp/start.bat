@echo off
chcp 65001 >nul
echo 🚀 启动支付链接系统本地开发环境...

REM 检查是否配置了环境变量文件
if not exist ".env" (
    if exist "env.example" (
        echo 📋 未找到 .env 文件，请复制 env.example 为 .env 并配置相应参数
        echo 执行命令：copy env.example .env
        pause
        exit /b 1
    ) else (
        echo ❌ 未找到环境变量配置文件
        pause
        exit /b 1
    )
)

REM 检查 Go 是否安装
go version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Go 未安装或未添加到 PATH
    pause
    exit /b 1
)

REM 检查 Node.js 是否安装
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js 未安装或未添加到 PATH
    pause
    exit /b 1
)

REM 安装 Go 依赖
echo 📦 安装 Go 依赖...
go mod tidy
if %errorlevel% neq 0 (
    echo ❌ Go 依赖安装失败
    pause
    exit /b 1
)

REM 安装前端依赖
echo 📦 安装前端依赖...
cd frontend
if not exist "node_modules" (
    npm install
    if %errorlevel% neq 0 (
        echo ❌ 前端依赖安装失败
        cd ..
        pause
        exit /b 1
    )
)
cd ..

echo ✅ 依赖安装完成

REM 提示启动选项
echo.
echo 🎯 选择启动模式：
echo    1. 启动后端服务器 (Go)
echo    2. 启动前端开发服务器 (React)
echo    3. 同时启动前后端 (推荐)
echo.

set /p choice="请输入选择 (1-3): "

if "%choice%"=="1" (
    echo 🔥 启动后端服务器...
    go run main.go
) else if "%choice%"=="2" (
    echo 🔥 启动前端开发服务器...
    cd frontend
    npm start
) else if "%choice%"=="3" (
    echo 🔥 同时启动前后端服务器...
    echo 后端服务器将在 8080 端口启动
    echo 前端开发服务器将在 3000 端口启动
    echo.
    
    REM 启动后端服务器（后台运行）
    start "后端服务器" cmd /c "go run main.go"
    
    REM 等待一下让后端启动
    timeout /t 3 >nul
    
    REM 启动前端开发服务器
    cd frontend
    npm start
) else (
    echo ❌ 无效选择
    pause
    exit /b 1
)

pause
