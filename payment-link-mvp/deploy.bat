@echo off
chcp 65001 >nul
echo 🚀 开始部署支付链接系统到 Vercel...

REM 检查是否安装了 Vercel CLI
vercel --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Vercel CLI 未安装，请先安装：
    echo npm i -g vercel
    pause
    exit /b 1
)

REM 检查是否在正确的目录
if not exist "vercel.json" (
    echo ❌ 未找到 vercel.json 文件，请确保在项目根目录运行此脚本
    pause
    exit /b 1
)

REM 检查环境变量配置
echo 📋 请确保已在 Vercel 控制台配置以下环境变量：
echo    - DB_HOST
echo    - DB_PORT
echo    - DB_USER
echo    - DB_PASSWORD
echo    - DB_NAME
echo    - EPUSDT_API_URL
echo    - EPUSDT_API_KEY
echo    - JWT_SECRET
echo    - ADMIN_USERNAME
echo    - ADMIN_PASSWORD
echo.

set /p confirm="是否已配置所有环境变量？(y/n): "
if /i "%confirm%" neq "y" (
    echo ❌ 请先配置环境变量后再部署
    pause
    exit /b 1
)

REM 检查 Go 依赖
echo 🔍 检查 Go 依赖...
if not exist "go.mod" (
    echo ❌ 未找到 go.mod 文件
    pause
    exit /b 1
)

REM 检查前端依赖
echo 🔍 检查前端依赖...
cd frontend
if not exist "node_modules" (
    echo 📦 安装前端依赖...
    npm install
    if %errorlevel% neq 0 (
        echo ❌ 前端依赖安装失败
        cd ..
        pause
        exit /b 1
    )
)
cd ..

REM 构建测试（可选）
set /p buildtest="是否在部署前进行本地构建测试？(y/n): "
if /i "%buildtest%"=="y" (
    echo 🔨 进行本地构建测试...
    
    REM 测试前端构建
    echo   测试前端构建...
    cd frontend
    npm run build
    if %errorlevel% neq 0 (
        echo ❌ 前端构建失败
        cd ..
        pause
        exit /b 1
    )
    cd ..
    
    echo ✅ 本地构建测试通过
)

REM 部署到 Vercel
echo 🚀 开始部署到 Vercel...
vercel --prod

if %errorlevel% equ 0 (
    echo.
    echo 🎉 部署成功！
    echo.
    echo 📱 访问地址：
    echo    前端：https://your-project.vercel.app
    echo    API：https://your-project.vercel.app/api
    echo    健康检查：https://your-project.vercel.app/api/health
    echo.
    echo 📋 后续步骤：
    echo    1. 访问前端页面验证部署
    echo    2. 测试 API 健康检查
    echo    3. 使用管理员账户登录
    echo    4. 创建支付链接测试功能
) else (
    echo ❌ 部署失败，请检查错误信息
    pause
    exit /b 1
)

pause
