# Vercel 部署指南

## 前置准备

1. 确保你有 Vercel 账号（https://vercel.com）
2. 安装 Vercel CLI：`npm i -g vercel`
3. 准备数据库（推荐使用 PlanetScale、Supabase 或其他云数据库）

## 部署步骤

### 1. 登录 Vercel
```bash
vercel login
```

### 2. 在项目根目录执行部署
```bash
cd payment-link-mvp
vercel
```

### 3. 设置环境变量

在 Vercel Dashboard 中设置以下环境变量：

#### 前端环境变量
- `REACT_APP_API_URL`: 后端API地址（部署后会得到）

#### 后端环境变量
- `DATABASE_HOST`: 数据库主机地址
- `DATABASE_PORT`: 数据库端口（通常是3306）
- `DATABASE_USER`: 数据库用户名
- `DATABASE_PASSWORD`: 数据库密码
- `DATABASE_NAME`: 数据库名称（epusdt）
- `EPUSDT_API_URL`: EPUSDT服务地址
- `EPUSDT_API_KEY`: EPUSDT API密钥
- `JWT_SECRET`: JWT密钥（随机生成的安全字符串）
- `ADMIN_USERNAME`: 管理员用户名
- `ADMIN_PASSWORD`: 管理员密码

### 4. 数据库设置

如果使用云数据库，需要：
1. 创建数据库实例
2. 运行迁移脚本创建表结构
3. 配置数据库连接信息

### 5. 域名配置

部署完成后，Vercel会提供两个域名：
- 前端：`https://frontend-hdmst7q77-wuchunyangs-projects.vercel.app`
- 后端API：`https://payment-link-mvp-backend.vercel.app`

记得将后端域名设置为前端的 `REACT_APP_API_URL` 环境变量。

## 当前部署状态

✅ **全栈应用已部署并正常运行**
- 最新URL: https://payment-link-2j4ejm079-wuchunyangs-projects.vercel.app
- 主域名: https://payment-link-mvp.vercel.app
- 状态: ✅ 运行正常（Ready）
- 构建状态: ✅ 成功
- API端点: https://payment-link-mvp.vercel.app/api/*
- 前端页面: https://payment-link-mvp.vercel.app
- 前后端连接: ✅ 已配置并正常
- 部署时间: 2025年9月23日 19:10

### 功能验证状态
- ✅ API Health端点正常: `/api/health`
- ✅ 前端页面正常加载
- ✅ 静态资源路由正常
- ✅ CORS配置正常
- ✅ 路由配置正确

### 可用的访问URL
主域名正常访问：
- **主域名**: https://payment-link-mvp.vercel.app ✅
- 备用URL: https://payment-link-2j4ejm079-wuchunyangs-projects.vercel.app
- 备用URL: https://payment-link-1urkzzqg1-wuchunyangs-projects.vercel.app

### 部署架构
- 前端：React应用，部署在根路径 `/`
- 后端：Go API，部署在 `/api/*` 路径下
- 配置：统一域名下的前后端部署

## 文件结构说明

```
payment-link-mvp/
├── vercel.json                 # 主配置文件
├── frontend/
│   ├── vercel.json            # 前端专用配置
│   └── package.json           # 包含vercel-build脚本
├── backend/
│   ├── vercel.json            # 后端专用配置
│   └── main.go                # Go后端入口
└── VERCEL_DEPLOYMENT.md       # 本文档
```

## 常见问题

### 1. 网络访问问题
如果无法访问部署的应用：

#### 可能原因和解决方案：
1. **网络环境限制**
   - 某些网络环境可能阻止访问Vercel域名
   - 尝试使用不同的网络（如手机热点）
   - 检查防火墙或代理设置

2. **DNS解析问题**
   ```bash
   # 检查DNS解析
   nslookup payment-link-mvp.vercel.app
   
   # 尝试使用不同DNS
   nslookup payment-link-mvp.vercel.app 8.8.8.8
   ```

3. **CDN缓存问题**
   - 等待几分钟让CDN缓存刷新
   - 清除浏览器缓存
   - 尝试隐私模式/无痕模式

4. **测试部署状态**
   ```bash
   # 检查部署状态
   vercel list
   vercel inspect [deployment-url]
   ```

#### 验证步骤：
1. 确认部署状态为 "Ready"
2. 检查构建日志是否有错误
3. 测试API端点：`/api/health`
4. 使用不同设备/网络测试访问

### 2. Go版本问题
如果遇到Go版本兼容问题，在`backend/vercel.json`中指定Go版本：
```json
{
  "functions": {
    "main.go": {
      "runtime": "go1.19.x"
    }
  }
}
```

### 2. 数据库连接问题
确保：
- 数据库允许外部连接
- 防火墙配置正确
- 连接字符串格式正确

### 3. CORS问题
后端已配置CORS中间件，如果仍有问题，检查域名配置。

## 本地测试

部署前建议本地测试：

```bash
# 前端
cd frontend
npm install
npm run build
npm start

# 后端
cd backend
go run main.go
```

## 持续部署

连接GitHub仓库后，每次推送代码都会自动部署。

## 监控和日志

在Vercel Dashboard中可以查看：
- 部署状态
- 函数日志
- 性能指标
- 错误报告
