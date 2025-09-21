# 💰 Payment Link MVP - 支付链接系统

一个完整的基于区块链的支付链接系统，支持USDT支付、用户管理、订单跟踪等功能。

## 🚀 项目特性

### 核心功能
- 🔐 **用户认证系统** - 注册、登录、权限管理
- 💳 **支付链接创建** - 动态生成支付链接
- 🔄 **自动转账系统** - 基于中间人钱包的自动转账
- 📊 **订单管理** - 实时订单状态跟踪
- 👨‍💼 **管理员面板** - 完整的后台管理功能
- 🔗 **API集成** - RESTful API接口
- 🧪 **E2E测试** - 完整的端到端测试覆盖

### 技术栈

#### 前端
- **React 18** - 现代化React框架
- **TypeScript** - 类型安全
- **Material-UI (MUI)** - 现代化UI组件库
- **React Router** - 客户端路由
- **Axios** - HTTP客户端

#### 后端
- **Go (Golang)** - 高性能后端服务
- **Gin** - 轻量级Web框架
- **GORM** - ORM数据库操作
- **MySQL** - 关系型数据库
- **JWT** - 身份验证

#### 区块链集成
- **TRC-20 USDT** - 波场网络USDT支付
- **Epusdt** - 支付网关集成
- **钱包管理** - 多钱包自动选择

#### 开发工具
- **Docker** - 容器化部署
- **Playwright** - E2E测试框架
- **热重载** - 开发环境自动重载

## 📁 项目结构

```
payment-link-mvp/
├── backend/                 # Go后端服务
│   ├── internal/
│   │   ├── handler/        # HTTP处理器
│   │   ├── model/          # 数据模型
│   │   ├── service/        # 业务逻辑
│   │   └── middleware/     # 中间件
│   ├── config/             # 配置文件
│   └── main.go            # 主入口文件
├── frontend/               # React前端应用
│   ├── src/
│   │   ├── components/     # 可复用组件
│   │   ├── pages/         # 页面组件
│   │   ├── contexts/      # React Context
│   │   ├── services/      # API服务
│   │   └── types/         # TypeScript类型定义
│   ├── public/            # 静态资源
│   └── build/             # 构建输出
├── docker-compose.yml     # Docker编排文件
├── e2e-payment.spec.js    # E2E测试脚本
└── README.md              # 项目文档
```

## 🛠️ 快速开始

### 环境要求
- Node.js 16+
- Go 1.19+
- Docker & Docker Compose
- MySQL 8.0+

### 1. 克隆项目
```bash
git clone https://github.com/hanhanyiduo/payment-link-mvp.git
cd payment-link-mvp
```

### 2. 启动服务
```bash
# 使用Docker Compose启动所有服务
docker-compose up -d

# 或手动启动
# 启动后端
cd backend && go run main.go

# 启动前端（新终端）
cd frontend && npm install && npm start
```

### 3. 访问应用
- **前端应用**: http://localhost:3000
- **管理后台**: http://localhost:3000/admin
- **API文档**: http://localhost:8080/api

## 🔧 配置说明

### 环境变量
```bash
# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password
DB_NAME=payment_system

# JWT配置
JWT_SECRET=your-secret-key

# Epusdt配置
EPUSDT_BASE_URL=https://your-epusdt-service.com
```

### 数据库初始化
系统启动时会自动创建必要的数据表，包括：
- 用户表 (users)
- 支付链接表 (payment_links)
- 订单表 (orders)
- 中间人钱包表 (intermediate_wallets)
- 转账记录表 (transfer_records)

## 📊 功能模块

### 用户端功能
1. **用户注册/登录**
   - 邮箱验证
   - 密码强度检测
   - JWT身份验证

2. **支付链接管理**
   - 创建支付链接
   - 设置支付金额
   - 配置回调地址
   - 链接分享

3. **订单跟踪**
   - 实时订单状态
   - 支付进度查看
   - 历史订单记录

### 管理员功能
1. **中间人钱包管理**
   - 添加/删除钱包
   - 钱包余额监控
   - 私钥管理

2. **系统配置**
   - 费率设置
   - Epusdt配置
   - 回调地址管理

3. **数据统计**
   - 交易统计
   - 用户统计
   - 收益分析

## 🧪 测试

### 运行E2E测试
```bash
# 安装测试依赖
npm install

# 运行完整的支付流程测试
npx playwright test e2e-payment.spec.js
```

### 测试覆盖范围
- ✅ 用户注册和登录流程
- ✅ 支付链接创建
- ✅ 管理员钱包配置
- ✅ 完整支付流程
- ✅ 订单状态验证

## 🔒 安全特性

- **JWT身份验证** - 安全的用户认证
- **密码加密** - bcrypt密码哈希
- **API权限控制** - 基于角色的访问控制
- **私钥加密存储** - 敏感信息加密保护
- **CORS配置** - 跨域请求安全控制

## 🚀 部署指南

### Docker部署（推荐）
```bash
# 构建并启动所有服务
docker-compose up -d --build

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f
```

### 手动部署
```bash
# 构建前端
cd frontend
npm run build

# 构建后端
cd ../backend
go build -o main .

# 启动服务
./main
```

## 📈 性能优化

- **前端优化**
  - 代码分割和懒加载
  - 组件缓存
  - 图片优化

- **后端优化**
  - 数据库连接池
  - 缓存机制
  - API响应压缩

- **数据库优化**
  - 索引优化
  - 查询优化
  - 连接池配置

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📝 更新日志

### v1.0.0 (2025-09-21)
- ✨ 完整的支付链接系统
- ✨ 用户认证和权限管理
- ✨ 管理员后台功能
- ✨ E2E测试覆盖
- ✨ Docker容器化部署
- 🐛 修复注册页面渲染问题
- 🐛 修复转账记录显示问题

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 📞 联系方式

- 项目维护者: [hanhanyiduo](https://github.com/hanhanyiduo)
- 项目地址: https://github.com/hanhanyiduo/payment-link-mvp
- 问题反馈: [Issues](https://github.com/hanhanyiduo/payment-link-mvp/issues)

---

⭐ 如果这个项目对你有帮助，请给个Star支持一下！
