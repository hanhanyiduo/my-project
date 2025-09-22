#!/bin/bash

# 一行代码嵌入收款网关 - 演示启动脚本

echo "🚀 启动一行代码嵌入收款网关演示..."

# 检查是否在正确的目录
if [ ! -f "ONE_LINE_INTEGRATION_GUIDE.md" ]; then
    echo "❌ 请在项目根目录运行此脚本"
    exit 1
fi

echo "📦 安装前端依赖..."
cd frontend
if [ ! -d "node_modules" ]; then
    npm install
fi

echo "🏗️ 构建前端..."
npm run build

echo "🔧 启动后端服务..."
cd ../backend
go mod tidy

echo "🌟 启动服务器..."
echo ""
echo "📍 访问地址："
echo "   管理后台: http://localhost:8080/admin"
echo "   SDK演示:  http://localhost:8080/sdk/examples/one-line-integration.html"
echo "   API文档:  http://localhost:8080/health"
echo ""
echo "💡 使用说明："
echo "   1. 访问管理后台创建API密钥"
echo "   2. 进入SDK集成页面获取集成代码"
echo "   3. 访问演示页面测试支付功能"
echo ""
echo "🔧 停止服务: Ctrl+C"
echo ""

# 启动Go服务器
go run main.go


