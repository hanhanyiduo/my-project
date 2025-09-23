#!/bin/bash

# 支付链接系统 Vercel 部署脚本

echo "🚀 开始部署支付链接系统到 Vercel..."

# 检查是否安装了 Vercel CLI
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI 未安装，请先安装："
    echo "npm i -g vercel"
    exit 1
fi

# 检查是否在正确的目录
if [ ! -f "vercel.json" ]; then
    echo "❌ 未找到 vercel.json 文件，请确保在项目根目录运行此脚本"
    exit 1
fi

# 检查环境变量配置
echo "📋 请确保已在 Vercel 控制台配置以下环境变量："
echo "   - DB_HOST"
echo "   - DB_PORT"
echo "   - DB_USER"
echo "   - DB_PASSWORD"
echo "   - DB_NAME"
echo "   - EPUSDT_API_URL"
echo "   - EPUSDT_API_KEY"
echo "   - JWT_SECRET"
echo "   - ADMIN_USERNAME"
echo "   - ADMIN_PASSWORD"
echo ""

read -p "是否已配置所有环境变量？(y/n): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ 请先配置环境变量后再部署"
    exit 1
fi

# 检查 Go 依赖
echo "🔍 检查 Go 依赖..."
if [ ! -f "go.mod" ]; then
    echo "❌ 未找到 go.mod 文件"
    exit 1
fi

# 检查前端依赖
echo "🔍 检查前端依赖..."
cd frontend
if [ ! -d "node_modules" ]; then
    echo "📦 安装前端依赖..."
    npm install
fi
cd ..

# 构建测试（可选）
read -p "是否在部署前进行本地构建测试？(y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🔨 进行本地构建测试..."
    
    # 测试前端构建
    echo "  测试前端构建..."
    cd frontend
    npm run build
    if [ $? -ne 0 ]; then
        echo "❌ 前端构建失败"
        exit 1
    fi
    cd ..
    
    echo "✅ 本地构建测试通过"
fi

# 部署到 Vercel
echo "🚀 开始部署到 Vercel..."
vercel --prod

if [ $? -eq 0 ]; then
    echo ""
    echo "🎉 部署成功！"
    echo ""
    echo "📱 访问地址："
    echo "   前端：https://your-project.vercel.app"
    echo "   API：https://your-project.vercel.app/api"
    echo "   健康检查：https://your-project.vercel.app/api/health"
    echo ""
    echo "📋 后续步骤："
    echo "   1. 访问前端页面验证部署"
    echo "   2. 测试 API 健康检查"
    echo "   3. 使用管理员账户登录"
    echo "   4. 创建支付链接测试功能"
else
    echo "❌ 部署失败，请检查错误信息"
    exit 1
fi
