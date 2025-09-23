# 添加 Vercel 环境变量的脚本

# 数据库配置
echo "添加数据库环境变量..."
echo "localhost" | vercel env add DATABASE_HOST production
echo "5432" | vercel env add DATABASE_PORT production  
echo "postgres" | vercel env add DATABASE_USER production
echo "password123" | vercel env add DATABASE_PASSWORD production
echo "payment_links" | vercel env add DATABASE_NAME production

# EPUSDT 配置
echo "添加 EPUSDT 环境变量..."
echo "https://api.epusdt.com" | vercel env add EPUSDT_API_URL production
echo "your-epusdt-api-key" | vercel env add EPUSDT_API_KEY production

# JWT 和管理员配置
echo "添加认证环境变量..."
echo "your-super-secret-jwt-key-here" | vercel env add JWT_SECRET production
echo "admin" | vercel env add ADMIN_USERNAME production
echo "admin123" | vercel env add ADMIN_PASSWORD production

echo "所有环境变量添加完成！"
