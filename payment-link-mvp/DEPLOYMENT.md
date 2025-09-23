# Vercel 部署指南

本项目已配置为可直接部署到 Vercel 平台。

## 部署步骤

### 1. 准备工作

1. 确保你有 Vercel 账户
2. 安装 Vercel CLI：`npm i -g vercel`
3. 准备数据库（MySQL）和 Epusdt 支付接口

### 2. 设置环境变量

在 Vercel 项目设置中添加以下环境变量：

#### 数据库配置
```
DB_HOST=your-mysql-host
DB_PORT=3306
DB_USER=your-mysql-username
DB_PASSWORD=your-mysql-password
DB_NAME=payment_link_db
```

#### Epusdt 支付配置
```
EPUSDT_API_URL=https://your-epusdt-domain.com
EPUSDT_API_KEY=your-epusdt-api-key
```

#### JWT 和管理员配置
```
JWT_SECRET=your-super-secret-jwt-key-at-least-32-characters
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-admin-password
```

### 3. 部署方式

#### 方式一：通过 Vercel CLI
```bash
# 在项目根目录执行
cd my-project/payment-link-mvp
vercel --prod
```

#### 方式二：通过 GitHub 集成
1. 将代码推送到 GitHub 仓库
2. 在 Vercel 控制台中导入该仓库
3. 配置环境变量
4. 部署

### 4. 项目结构

```
my-project/payment-link-mvp/
├── api/                    # 后端 API (Go)
│   └── index.go           # Vercel 函数入口
├── frontend/              # 前端应用 (React)
│   ├── src/
│   ├── public/
│   └── package.json
├── backend/               # 原始后端代码
├── vercel.json           # Vercel 配置文件
├── go.mod                # Go 依赖管理
└── DEPLOYMENT.md         # 本文档
```

### 5. 配置说明

#### vercel.json 配置
- `builds`: 定义构建配置
  - 前端：使用 `@vercel/static-build` 构建 React 应用
  - 后端：使用 `@vercel/go` 构建 Go API
- `routes`: 定义路由规则
  - `/api/*` 请求转发到 Go 函数
  - 静态文件和前端路由处理
- `env`: 环境变量映射
- `functions`: 函数配置（超时等）

#### API 入口 (api/index.go)
- 使用 `Handler` 函数作为 Vercel 函数入口
- 初始化所有服务和中间件
- 配置路由和认证

### 6. 访问地址

部署成功后，你可以通过以下地址访问：

- **前端界面**: `https://your-project.vercel.app`
- **API 接口**: `https://your-project.vercel.app/api`
- **健康检查**: `https://your-project.vercel.app/api/health`

### 7. 常见问题

#### 数据库连接问题
- 确保数据库服务器允许外部连接
- 检查防火墙和安全组设置
- 验证连接字符串格式

#### 环境变量问题
- 在 Vercel 控制台中检查环境变量设置
- 确保所有必需的环境变量都已配置
- 注意环境变量名称大小写

#### 构建失败
- 检查 Go 版本兼容性
- 确保所有依赖都在 go.mod 中
- 查看构建日志获取详细错误信息

### 8. 本地开发

如果需要在本地运行：

```bash
# 后端
cd backend
go run main.go

# 前端
cd frontend
npm install
npm start
```

### 9. 数据库初始化

首次部署后，数据库表会自动创建。默认管理员账户会根据环境变量自动创建。

### 10. 监控和日志

- 在 Vercel 控制台查看函数日志
- 监控函数执行时间和错误率
- 设置告警通知

## 支持

如有问题，请检查：
1. Vercel 构建日志
2. 函数运行日志
3. 环境变量配置
4. 数据库连接状态
