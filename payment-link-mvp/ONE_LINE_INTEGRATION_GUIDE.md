# 🚀 一行代码嵌入收款网关 - 完整指南

## 📋 项目概览

本项目实现了"一行代码嵌入收款网关"功能，让开发者只需一行代码就能为自己的网站或应用添加数字货币支付功能。

## ✨ 核心特性

- 🎯 **一行代码集成** - 最简单的集成方式，无需复杂配置
- 🔐 **API密钥认证** - 安全的API密钥管理系统
- ⚡ **自动回调通知** - 支付成功后自动触发Webhook回调
- 🌍 **USDT支付支持** - 支持USDT (TRC20) 数字货币支付
- 📱 **响应式界面** - 完美适配桌面端和移动端
- 🎨 **多主题支持** - 支持现代、暗色、浅色等多种主题
- 🔄 **实时状态轮询** - 自动检测支付状态变化

## 🏗️ 架构组成

### 1. 前端SDK (`payment-link-mvp/sdk/one-line-embed.js`)
- 完整的JavaScript SDK，支持一行代码集成
- 美观的支付弹窗界面
- 自动状态轮询和回调处理
- 多种集成方式支持

### 2. 后端API增强
- **SDK处理器** (`internal/handler/sdk_handler.go`) - 生成集成代码和配置
- **支付API优化** - 增强的支付订单创建和状态查询接口
- **静态文件服务** - SDK文件的CDN服务

### 3. 管理后台界面
- **SDK集成页面** (`frontend/src/pages/SDKIntegrationPage.tsx`) - 一行代码生成工具
- **导航菜单更新** - 新增"SDK集成"菜单项
- **Webhook配置** - 现有的回调配置功能

## 🎯 使用方法

### 方法1: 一行代码自动初始化（推荐）

```html
<!-- 最简单的集成方式 -->
<script src="https://your-domain.com/sdk/one-line-embed.js" 
        data-api-key="sk_live_your_api_key"
        data-base-url="https://your-gateway.com"
        data-theme="modern"></script>

<!-- 调用支付 -->
<button onclick="payForService()">购买VIP服务 - ¥299</button>

<script>
function payForService() {
    CryptoPay.pay({
        amount: 299,
        orderId: 'order_' + Date.now(),
        title: 'VIP服务订阅',
        onSuccess: function(data) {
            alert('支付成功！订单号：' + data.order_id);
            // 激活用户服务
            window.location.href = '/dashboard?activated=true';
        }
    });
}
</script>
```

### 方法2: 手动初始化

```html
<script src="https://your-domain.com/sdk/one-line-embed.js"></script>
<script>
  CryptoPay.init({
    apiKey: 'sk_live_your_api_key',
    baseUrl: 'https://your-gateway.com',
    theme: 'modern',
    onSuccess: function(data) {
      console.log('支付成功:', data);
      // 处理支付成功逻辑
    }
  });
  
  // 创建支付
  CryptoPay.pay({
    amount: 299,
    orderId: 'order_123',
    title: 'VIP服务'
  });
</script>
```

### 方法3: 极简一行调用

```javascript
// 最快速的支付调用
CryptoPay.quickPay(
    'sk_live_your_api_key',     // API密钥
    'https://your-gateway.com', // 网关地址
    299,                        // 金额
    'order_' + Date.now(),      // 订单ID
    'VIP服务订阅'               // 服务名称
);
```

## 🔄 完整支付流程

1. **用户点击支付按钮** → 调用CryptoPay.pay()
2. **SDK创建支付订单** → 调用后端API生成支付地址和二维码
3. **显示支付界面** → 用户扫码或转账完成支付
4. **状态轮询检测** → SDK自动检测支付状态变化
5. **支付成功确认** → 触发onSuccess回调
6. **服务端回调** → 系统向开发者配置的Webhook地址发送通知
7. **自动服务激活** → 开发者后台处理回调，激活用户服务

## 📡 Webhook回调处理

### Node.js示例

```javascript
const express = require('express');
const crypto = require('crypto');

const app = express();
app.use(express.json());

// 支付成功回调处理
app.post('/payment/webhook', (req, res) => {
    const { order_id, trade_id, status, amount, transaction_hash } = req.body;
    
    // 验证签名（推荐）
    const signature = req.headers['x-callback-signature'];
    if (!verifySignature(req.body, signature)) {
        return res.status(401).json({ error: 'Invalid signature' });
    }
    
    if (status === 'success') {
        // 激活用户服务
        activateUserService(order_id, amount);
        
        // 发送确认邮件
        sendConfirmationEmail(order_id);
        
        // 记录支付日志
        console.log('支付成功:', { order_id, trade_id, amount });
    }
    
    res.json({ message: 'success' });
});

async function activateUserService(orderId, amount) {
    // 根据订单ID和金额激活对应服务
    const order = await Order.findOne({ orderId });
    if (order) {
        await User.updateOne(
            { _id: order.userId }, 
            { 
                vipStatus: 'active',
                vipExpireAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30天
            }
        );
    }
}

function verifySignature(payload, signature) {
    const secret = process.env.WEBHOOK_SECRET;
    const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(JSON.stringify(payload))
        .digest('hex');
    
    return signature === expectedSignature;
}

app.listen(3000, () => {
    console.log('服务器启动在端口 3000');
});
```

### PHP示例

```php
<?php
function verifyWebhookSignature($payload, $signature, $secret) {
    $expectedSignature = hash_hmac('sha256', $payload, $secret);
    return hash_equals($signature, $expectedSignature);
}

// 获取回调数据
$signature = $_SERVER['HTTP_X_CALLBACK_SIGNATURE'];
$payload = file_get_contents('php://input');
$secret = $_ENV['WEBHOOK_SECRET'];

// 验证签名
if (!verifyWebhookSignature($payload, $signature, $secret)) {
    http_response_code(401);
    echo json_encode(['error' => 'Invalid signature']);
    exit;
}

$data = json_decode($payload, true);

if ($data['status'] === 'success') {
    // 激活用户服务
    activateUserService($data['order_id'], $data['amount']);
    
    // 记录日志
    error_log('支付成功: ' . $data['order_id']);
}

echo json_encode(['message' => 'success']);

function activateUserService($orderId, $amount) {
    // 实现服务激活逻辑
    $pdo = new PDO('mysql:host=localhost;dbname=your_db', $username, $password);
    
    $stmt = $pdo->prepare("UPDATE users SET vip_status = 'active', vip_expire_at = DATE_ADD(NOW(), INTERVAL 30 DAY) WHERE order_id = ?");
    $stmt->execute([$orderId]);
}
?>
```

## 🛠️ 管理后台使用

### 1. 创建API密钥
1. 登录管理后台
2. 进入"API密钥管理"页面
3. 点击"创建新密钥"
4. 输入密钥名称和描述
5. 复制生成的API密钥（以`sk_live_`开头）

### 2. 获取集成代码
1. 进入"SDK集成"页面
2. 查看不同的集成方式选项卡
3. 复制相应的代码到您的项目中
4. 替换API密钥为您的真实密钥

### 3. 配置Webhook
1. 进入"Webhook配置"页面
2. 设置您的回调URL
3. 配置回调密钥用于签名验证
4. 测试回调连接

## 🎨 SDK配置选项

```javascript
CryptoPay.init({
    apiKey: 'sk_live_your_api_key',      // 必需：API密钥
    baseUrl: 'https://your-gateway.com', // 必需：网关地址
    theme: 'modern',                     // 主题：modern | dark | light
    language: 'zh-CN',                   // 语言：zh-CN | en-US
    autoClose: true,                     // 支付成功后自动关闭弹窗
    timeout: 300000,                     // 支付超时时间（毫秒）
    pollInterval: 3000,                  // 状态轮询间隔（毫秒）
    showQR: true,                        // 显示二维码
    showAddress: true,                   // 显示支付地址
    enableCopy: true,                    // 启用复制功能
    debug: false,                        // 调试模式
    onSuccess: function(data) {          // 成功回调
        console.log('支付成功:', data);
    },
    onError: function(error) {           // 错误回调
        console.error('支付失败:', error);
    },
    onCancel: function() {               // 取消回调
        console.log('用户取消支付');
    },
    onStatusChange: function(status, data) { // 状态变化回调
        console.log('状态变化:', status, data);
    }
});
```

## 🧪 测试和演示

### 在线演示
访问：`http://localhost:8080/sdk/examples/one-line-integration.html`

### 本地测试步骤

1. **启动后端服务**
```bash
cd payment-link-mvp/backend
go run main.go
```

2. **启动前端服务**
```bash
cd payment-link-mvp/frontend
npm start
```

3. **访问管理后台**
- URL: http://localhost:3000/admin
- 创建API密钥
- 获取集成代码

4. **测试SDK集成**
- 打开演示页面：http://localhost:8080/sdk/examples/one-line-integration.html
- 点击任意服务卡片测试支付流程
- 查看浏览器控制台的调试信息

## 🔒 安全建议

1. **API密钥安全**
   - 不要在前端代码中硬编码API密钥
   - 定期更换API密钥
   - 监控API密钥使用情况

2. **Webhook安全**
   - 务必验证回调签名
   - 使用HTTPS协议
   - 设置IP白名单（如果可能）

3. **数据验证**
   - 验证回调数据的完整性
   - 防止重复处理同一订单
   - 记录所有支付相关日志

## 📊 监控和分析

### API使用统计
```javascript
// 获取API密钥使用统计
fetch('/api/api-keys/stats', {
    headers: {
        'Authorization': 'Bearer ' + userToken
    }
})
.then(res => res.json())
.then(stats => {
    console.log('总调用次数:', stats.total_calls);
    console.log('成功率:', stats.success_rate);
    console.log('本月收入:', stats.monthly_revenue);
});
```

### 支付成功率监控
- 在管理后台查看支付统计
- 监控订单状态分布
- 分析失败原因和优化方向

## 🐛 常见问题

### Q: 如何获取API密钥？
A: 在管理后台的"API密钥管理"页面创建，每个密钥都有独立的权限和统计。

### Q: 支持哪些支付方式？
A: 目前支持USDT (TRC20)，后续会支持更多数字货币。

### Q: 如何处理支付成功后的业务逻辑？
A: 通过SDK的onSuccess回调处理前端逻辑，通过Webhook接收服务端通知。

### Q: SDK是否支持自定义样式？
A: 支持多种主题，也可通过CSS覆盖自定义样式。

### Q: 如何处理支付失败？
A: SDK会自动处理失败状态，触发onError回调，开发者可在回调中处理失败逻辑。

## 🚀 部署建议

### 生产环境配置
1. 使用HTTPS协议
2. 配置CDN加速SDK文件
3. 设置合适的CORS策略
4. 配置日志监控和告警

### 性能优化
1. 启用gzip压缩
2. 设置适当的缓存头
3. 使用负载均衡
4. 监控API响应时间

## 📞 技术支持

- 📧 邮箱：support@your-domain.com
- 💬 在线客服：https://your-domain.com/support
- 📚 完整文档：https://docs.your-domain.com
- 🐛 问题反馈：https://github.com/your-org/crypto-payment-sdk/issues

---

💡 **提示**: 这个SDK让集成数字货币支付变得像使用支付宝一样简单！

🚀 **开始使用**: [查看在线演示](http://localhost:8080/sdk/examples/one-line-integration.html) | [下载SDK](http://localhost:8080/sdk/one-line-embed.js)


