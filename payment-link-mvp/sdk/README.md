# 🚀 CryptoPay SDK 使用指南

## 📋 目录
- [快速开始](#快速开始)
- [一行代码集成](#一行代码集成)
- [标准集成](#标准集成)
- [API参考](#api参考)
- [配置选项](#配置选项)
- [回调处理](#回调处理)
- [安全建议](#安全建议)

## 🚀 快速开始

### 方法一：一行代码集成（推荐）

```html
<!-- 引入SDK并自动初始化 -->
<script src="https://gateway.com/sdk/one-line-embed.js" 
        data-api-key="sk_live_YOUR_API_KEY_HERE"
        data-base-url="https://gateway.com"></script>

<!-- 添加支付按钮 -->
<button onclick="CryptoPay.quickPay(299, 'order_123', 'VIP会员服务')">
    立即支付 ¥299
</button>
```

### 方法二：标准集成

```javascript
// 1. 引入SDK
import CryptoPay from './crypto-payment-sdk.js';

// 2. 初始化
CryptoPay.init({
    apiKey: 'sk_live_YOUR_API_KEY_HERE',
    baseUrl: 'https://gateway.com'
});

// 3. 发起支付
CryptoPay.pay({
    amount: 299,
    orderId: 'order_123',
    productName: 'VIP会员服务'
});
```

### 方法三：超简单集成

```javascript
// 一行代码完成支付
CryptoPay.quickPay(
    'sk_live_YOUR_API_KEY_HERE',           // API密钥
    'https://gateway.com',                 // 网关地址
    299,                                   // 金额(分)
    'order_123',                          // 订单ID
    'VIP会员服务'                         // 商品名称
);
```

## 🔧 API密钥获取

### 获取步骤

1. 登录商户后台
2. 进入 "API密钥管理" 页面
3. 点击 "创建新密钥" 按钮
4. 输入密钥名称和描述
5. 复制生成的API密钥（以 `sk_live_` 开头）

### API密钥格式

```
sk_live_YOUR_API_KEY_HERE
```

## 📊 回调数据格式

### 支付成功回调

```javascript
{
    "order_id": "order_123456",
    "trade_id": "trade_789012",
    "amount": 299,
    "currency": "CNY",
    "status": "paid",
    "payment_method": "USDT_TRC20",
    "tx_hash": "0x1234567890abcdef...",
    "created_at": "2024-01-15T10:30:00Z",
    "paid_at": "2024-01-15T10:35:00Z"
}
```

### 支付失败回调

```javascript
{
    "order_id": "order_123456",
    "status": "failed",
    "error_code": "PAYMENT_TIMEOUT",
    "error_message": "支付超时",
    "created_at": "2024-01-15T10:30:00Z"
}
```

## ⚙️ 配置选项

```javascript
CryptoPay.init({
    apiKey: 'sk_live_YOUR_API_KEY_HERE',      // 必需：API密钥
    baseUrl: 'https://gateway.com',           // 必需：网关地址
    theme: 'light',                          // 可选：主题 light/dark
    language: 'zh',                          // 可选：语言 zh/en
    autoClose: true,                         // 可选：支付成功后自动关闭
    timeout: 300000,                         // 可选：支付超时时间(毫秒)
    
    // 回调函数
    onSuccess: function(data) {
        console.log('支付成功:', data);
    },
    onError: function(error) {
        console.log('支付失败:', error);
    },
    onCancel: function() {
        console.log('用户取消支付');
    }
});
```

## 🎨 自定义样式

```css
/* 自定义支付弹窗样式 */
.crypto-pay-modal {
    border-radius: 12px !important;
    box-shadow: 0 20px 40px rgba(0,0,0,0.1) !important;
}

.crypto-pay-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
    color: white !important;
}
```

## 📱 响应式设计

SDK自动适配移动端和桌面端：

```javascript
// 移动端优化配置
CryptoPay.init({
    apiKey: 'sk_live_YOUR_API_KEY_HERE',
    baseUrl: 'https://gateway.com',
    mobile: {
        fullscreen: true,        // 移动端全屏显示
        hideHeader: false,       // 隐藏标题栏
        swipeClose: true        // 支持滑动关闭
    }
});
```

## 🛡️ 安全建议

1. **不要在前端硬编码API密钥**
   ```javascript
   // ❌ 错误做法
   const apiKey = 'sk_live_YOUR_API_KEY_HERE';
   
   // ✅ 正确做法
   fetch('/api/get-payment-config')
       .then(res => res.json())
       .then(config => {
           CryptoPay.init({
               apiKey: config.publicKey,  // 使用公钥
               baseUrl: config.baseUrl
           });
       });
   ```

2. **使用HTTPS**
   ```html
   <!-- ✅ 正确 -->
   <script src="https://gateway.com/sdk/embed.js"></script>
   
   <!-- ❌ 错误 -->
   <script src="http://gateway.com/sdk/embed.js"></script>
   ```

3. **验证回调签名**
   ```javascript
   // 后端验证回调签名
   const crypto = require('crypto');
   
   function verifyCallback(payload, signature, secret) {
       const expectedSignature = crypto
           .createHmac('sha256', secret)
           .update(payload)
           .digest('hex');
       
       return signature === expectedSignature;
   }
   ```

## 🔍 调试模式

```javascript
// 开启调试模式
CryptoPay.init({
    apiKey: 'sk_live_YOUR_API_KEY_HERE',
    baseUrl: 'https://gateway.com',
    debug: true,                    // 开启调试日志
    testMode: true                  // 测试模式（不会真实扣款）
});
```

## 📈 错误处理

```javascript
CryptoPay.pay({
    amount: 299,
    orderId: 'order_123',
    productName: 'VIP服务'
}).catch(error => {
    switch(error.code) {
        case 'INVALID_API_KEY':
            console.error('API密钥无效');
            break;
        case 'INSUFFICIENT_BALANCE':
            console.error('余额不足');
            break;
        case 'NETWORK_ERROR':
            console.error('网络错误，请重试');
            break;
        default:
            console.error('未知错误:', error.message);
    }
});
```

## 🌍 多语言支持

```javascript
// 设置语言
CryptoPay.setLanguage('en');  // 英文
CryptoPay.setLanguage('zh');  // 中文

// 自定义文本
CryptoPay.init({
    apiKey: 'sk_live_YOUR_API_KEY_HERE',
    baseUrl: 'https://gateway.com',
    texts: {
        'pay_button': '立即支付',
        'cancel_button': '取消',
        'success_message': '支付成功！',
        'error_message': '支付失败，请重试'
    }
});
```

## 📞 技术支持

- 📧 邮箱: support@cryptopay.com
- 💬 在线客服: https://cryptopay.com/support
- 📚 完整文档: https://docs.cryptopay.com
- 🐛 问题反馈: https://github.com/cryptopay/sdk/issues

---

© 2024 CryptoPay. All rights reserved.
