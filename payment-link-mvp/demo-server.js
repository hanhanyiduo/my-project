/**
 * 模拟支付网关服务器 - 用于演示一行代码嵌入收款功能
 * 这个服务器模拟了完整的支付流程，包括API密钥验证、订单创建、状态查询等
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = 3001;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'sdk')));

// 模拟数据存储
const apiKeys = new Map([
    ['sk_live_demo_key_12345678901234567890abcdef', {
        id: 'demo_key_1',
        name: '演示API密钥',
        status: 'active',
        created_at: new Date().toISOString(),
        total_calls: 0,
        total_revenue: 0,
        webhook_url: 'http://localhost:3000/webhook/payment' // 默认回调地址
    }]
]);

const orders = new Map();
const payments = new Map();
const webhookLogs = new Map(); // 存储Webhook调用日志

// API密钥验证中间件
function verifyApiKey(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Missing or invalid authorization header' });
    }

    const apiKey = authHeader.substring(7);
    if (!apiKeys.has(apiKey)) {
        return res.status(401).json({ error: 'Invalid API key' });
    }

    const keyInfo = apiKeys.get(apiKey);
    if (keyInfo.status !== 'active') {
        return res.status(401).json({ error: 'API key is not active' });
    }

    // 更新使用统计
    keyInfo.total_calls++;
    req.apiKey = apiKey;
    req.keyInfo = keyInfo;
    next();
}

// 生成模拟的支付地址和二维码
function generatePaymentInfo(amount, orderId) {
    // 模拟USDT-TRC20地址
    const address = 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t';
    const usdtAmount = (amount / 7.2).toFixed(2); // 模拟汇率 1 USDT = 7.2 CNY
    
    // 生成二维码内容
    const qrContent = `${address}?amount=${usdtAmount}&token=TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t`;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrContent)}`;
    
    return {
        address,
        amount: usdtAmount,
        qrCodeUrl,
        currency: 'USDT-TRC20'
    };
}

// Webhook回调函数
async function triggerWebhook(order) {
    const apiKeyInfo = apiKeys.get(order.api_key);
    if (!apiKeyInfo || !apiKeyInfo.webhook_url) {
        console.log(`⚠️ 订单 ${order.trade_id} 没有配置Webhook地址`);
        return;
    }

    const webhookData = {
        event: 'payment.success',
        trade_id: order.trade_id,
        order_id: order.order_id,
        amount: order.amount,
        title: order.title,
        status: order.status,
        transaction_hash: order.transaction_hash,
        payment_address: order.payment_info.address,
        payment_amount: order.payment_info.amount,
        currency: order.payment_info.currency,
        created_at: order.created_at,
        updated_at: order.updated_at,
        timestamp: new Date().toISOString()
    };

    try {
        console.log(`📤 发送Webhook到: ${apiKeyInfo.webhook_url}`);
        console.log(`📦 Webhook数据:`, webhookData);

        // 模拟HTTP请求 (在真实环境中这里会发送真实的HTTP请求)
        const webhookResponse = await simulateWebhookCall(apiKeyInfo.webhook_url, webhookData);
        
        // 记录Webhook日志
        const logId = `webhook_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
        webhookLogs.set(logId, {
            id: logId,
            trade_id: order.trade_id,
            webhook_url: apiKeyInfo.webhook_url,
            request_data: webhookData,
            response_status: webhookResponse.status,
            response_data: webhookResponse.data,
            created_at: new Date().toISOString()
        });

        console.log(`✅ Webhook发送成功: ${order.trade_id} -> ${apiKeyInfo.webhook_url}`);
        
    } catch (error) {
        console.error(`❌ Webhook发送失败: ${order.trade_id}`, error);
        
        // 记录失败日志
        const logId = `webhook_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
        webhookLogs.set(logId, {
            id: logId,
            trade_id: order.trade_id,
            webhook_url: apiKeyInfo.webhook_url,
            request_data: webhookData,
            error: error.message,
            created_at: new Date().toISOString()
        });
    }
}

// 模拟Webhook HTTP请求
async function simulateWebhookCall(url, data) {
    // 在真实环境中，这里会使用 fetch 或 axios 发送真实的HTTP请求
    // 这里我们模拟一个成功的响应
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                status: 200,
                data: { success: true, message: '服务开通成功' }
            });
        }, 500); // 模拟网络延迟
    });
}

// 🎯 主要API路由

// 1. 创建支付订单 (SDK调用的核心接口)
app.get('/api/payment/url', verifyApiKey, (req, res) => {
    const { amount, order_id, title } = req.query;
    
    if (!amount || !order_id || !title) {
        return res.status(400).json({ error: 'Missing required parameters: amount, order_id, title' });
    }

    // 生成交易ID
    const tradeId = `TXN_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    
    // 生成支付信息
    const paymentInfo = generatePaymentInfo(parseFloat(amount), order_id);
    
    // 创建订单记录
    const orderData = {
        trade_id: tradeId,
        order_id: order_id,
        amount: parseFloat(amount),
        title: title,
        status: 'pending',
        payment_info: paymentInfo,
        api_key: req.apiKey,
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString() // 30分钟过期
    };
    
    orders.set(tradeId, orderData);
    
    // 更新API密钥统计
    req.keyInfo.total_revenue += parseFloat(amount);
    
    console.log(`🚀 新订单创建: ${tradeId} - ${title} - ¥${amount}`);
    
    res.json({
        trade_id: tradeId,
        order_id: order_id,
        amount: parseFloat(amount),
        title: title,
        payment_url: `http://localhost:${PORT}/payment/${tradeId}`,
        qr_code: paymentInfo.qrCodeUrl,
        payment_address: paymentInfo.address,
        payment_amount: paymentInfo.amount,
        currency: paymentInfo.currency,
        expires_at: orderData.expires_at,
        status: 'pending'
    });
});

// 2. 查询支付状态
app.get('/api/payment/status/:tradeId', verifyApiKey, (req, res) => {
    const { tradeId } = req.params;
    
    const order = orders.get(tradeId);
    if (!order) {
        return res.status(404).json({ error: 'Order not found' });
    }
    
    console.log(`📊 查询订单状态: ${tradeId} - ${order.status}`);
    
    res.json({
        trade_id: tradeId,
        order_id: order.order_id,
        status: order.status,
        amount: order.amount,
        title: order.title,
        created_at: order.created_at,
        updated_at: order.updated_at || order.created_at
    });
});

// 3. 模拟支付完成 (用于演示)
app.post('/api/demo/complete-payment/:tradeId', async (req, res) => {
    const { tradeId } = req.params;
    
    const order = orders.get(tradeId);
    if (!order) {
        return res.status(404).json({ error: 'Order not found' });
    }
    
    if (order.status !== 'pending') {
        return res.status(400).json({ error: 'Order is not in pending status' });
    }
    
    // 更新订单状态为成功
    order.status = 'success';
    order.updated_at = new Date().toISOString();
    order.transaction_hash = `0x${crypto.randomBytes(32).toString('hex')}`;
    
    console.log(`✅ 模拟支付完成: ${tradeId} - ${order.title}`);
    
    // 触发Webhook回调
    await triggerWebhook(order);
    
    // 模拟区块链确认延迟
    setTimeout(() => {
        console.log(`🔗 区块链确认: ${tradeId}`);
    }, 2000);
    
    res.json({
        message: 'Payment completed successfully',
        trade_id: tradeId,
        status: 'success',
        transaction_hash: order.transaction_hash
    });
});

// 4. API密钥管理接口
app.get('/api/keys', verifyApiKey, (req, res) => {
    const keys = Array.from(apiKeys.entries()).map(([key, info]) => ({
        key: key.substring(0, 20) + '...',
        ...info
    }));
    
    res.json({ keys });
});

// 5. 配置Webhook地址
app.post('/api/webhook/config', verifyApiKey, (req, res) => {
    const { webhook_url } = req.body;
    
    if (!webhook_url) {
        return res.status(400).json({ error: 'webhook_url is required' });
    }
    
    // 简单的URL验证
    try {
        new URL(webhook_url);
    } catch (error) {
        return res.status(400).json({ error: 'Invalid webhook URL format' });
    }
    
    // 更新API密钥的Webhook配置
    const keyInfo = req.keyInfo;
    keyInfo.webhook_url = webhook_url;
    keyInfo.updated_at = new Date().toISOString();
    
    console.log(`🔧 Webhook地址已更新: ${webhook_url}`);
    
    res.json({
        message: 'Webhook URL updated successfully',
        webhook_url: webhook_url
    });
});

// 6. 获取Webhook配置
app.get('/api/webhook/config', verifyApiKey, (req, res) => {
    const keyInfo = req.keyInfo;
    
    res.json({
        webhook_url: keyInfo.webhook_url || null,
        updated_at: keyInfo.updated_at
    });
});

// 7. 查询Webhook日志
app.get('/api/webhook/logs', verifyApiKey, (req, res) => {
    const { limit = 50, trade_id } = req.query;
    
    let logs = Array.from(webhookLogs.values());
    
    // 如果指定了trade_id，则过滤
    if (trade_id) {
        logs = logs.filter(log => log.trade_id === trade_id);
    }
    
    // 按创建时间倒序排列
    logs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    // 限制返回数量
    logs = logs.slice(0, parseInt(limit));
    
    res.json({
        logs: logs,
        total: logs.length
    });
});

// 8. 测试Webhook (发送测试数据)
app.post('/api/webhook/test', verifyApiKey, (req, res) => {
    const keyInfo = req.keyInfo;
    
    if (!keyInfo.webhook_url) {
        return res.status(400).json({ error: 'Webhook URL not configured' });
    }
    
    // 创建测试订单数据
    const testOrder = {
        trade_id: `TEST_${Date.now()}`,
        order_id: 'test_order_123',
        amount: 1,
        title: 'Webhook测试',
        status: 'success',
        transaction_hash: `0x${crypto.randomBytes(32).toString('hex')}`,
        payment_info: {
            address: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t',
            amount: '0.14',
            currency: 'USDT-TRC20'
        },
        api_key: req.apiKey,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };
    
    // 异步发送测试Webhook
    triggerWebhook(testOrder).then(() => {
        console.log(`🧪 测试Webhook发送完成: ${keyInfo.webhook_url}`);
    });
    
    res.json({
        message: 'Test webhook sent successfully',
        test_data: {
            trade_id: testOrder.trade_id,
            webhook_url: keyInfo.webhook_url
        }
    });
});

// 5. 支付页面路由
app.get('/payment/:tradeId', (req, res) => {
    const { tradeId } = req.params;
    const order = orders.get(tradeId);
    
    if (!order) {
        return res.status(404).send('<h1>订单不存在</h1>');
    }
    
    const html = `
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>支付 - ${order.title}</title>
        <style>
            body { 
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                margin: 0; padding: 20px; min-height: 100vh; display: flex; align-items: center; justify-content: center;
            }
            .payment-card { 
                background: white; border-radius: 16px; padding: 40px; max-width: 400px; text-align: center; box-shadow: 0 20px 40px rgba(0,0,0,0.2);
            }
            .qr-code { width: 250px; height: 250px; margin: 20px auto; border: 2px solid #eee; border-radius: 12px; }
            .amount { font-size: 2rem; color: #2c3e50; font-weight: bold; margin: 15px 0; }
            .address { background: #f8f9fa; padding: 15px; border-radius: 8px; font-family: monospace; font-size: 12px; word-break: break-all; margin: 15px 0; }
            .status { padding: 10px 20px; border-radius: 25px; font-weight: bold; margin: 20px 0; }
            .status.pending { background: #fff3cd; color: #856404; }
            .status.success { background: #d4edda; color: #155724; }
            .demo-btn { background: #28a745; color: white; border: none; padding: 12px 24px; border-radius: 25px; font-size: 14px; cursor: pointer; margin: 10px 5px; }
            .demo-btn:hover { background: #218838; }
        </style>
    </head>
    <body>
        <div class="payment-card">
            <h2>${order.title}</h2>
            <div class="amount">¥${order.amount} ≈ ${order.payment_info.amount} USDT</div>
            <div class="status pending" id="status">等待支付中...</div>
            
            <img src="${order.payment_info.qrCodeUrl}" alt="支付二维码" class="qr-code">
            
            <div class="address">
                <strong>支付地址:</strong><br>
                ${order.payment_info.address}
            </div>
            
            <div style="margin: 20px 0;">
                <p>请使用USDT钱包扫描二维码或转账到上述地址</p>
                <p style="color: #666; font-size: 14px;">订单ID: ${order.order_id}</p>
            </div>
            
            <!-- 演示按钮 -->
            <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 20px;">
                <p style="color: #666; font-size: 14px;">⚡ 演示模式 - 点击下方按钮模拟支付</p>
                <button class="demo-btn" onclick="simulatePayment()">模拟支付完成</button>
                <button class="demo-btn" onclick="checkStatus()" style="background: #007bff;">检查状态</button>
            </div>
        </div>
        
        <script>
            const tradeId = '${tradeId}';
            let statusCheckInterval;
            
            // 模拟支付完成
            async function simulatePayment() {
                try {
                    const response = await fetch(\`/api/demo/complete-payment/\${tradeId}\`, {
                        method: 'POST'
                    });
                    const data = await response.json();
                    
                    if (response.ok) {
                        document.getElementById('status').textContent = '支付成功！';
                        document.getElementById('status').className = 'status success';
                        alert('🎉 支付成功！\\n交易哈希: ' + data.transaction_hash);
                        
                        // 通知父窗口支付成功
                        if (window.parent) {
                            window.parent.postMessage({
                                type: 'payment_success',
                                trade_id: tradeId,
                                transaction_hash: data.transaction_hash
                            }, '*');
                        }
                    }
                } catch (error) {
                    alert('操作失败: ' + error.message);
                }
            }
            
            // 检查支付状态
            async function checkStatus() {
                try {
                    const response = await fetch(\`/api/payment/status/\${tradeId}\`, {
                        headers: {
                            'Authorization': 'Bearer sk_live_demo_key_12345678901234567890abcdef'
                        }
                    });
                    const data = await response.json();
                    
                    const statusEl = document.getElementById('status');
                    if (data.status === 'success') {
                        statusEl.textContent = '支付成功！';
                        statusEl.className = 'status success';
                    } else if (data.status === 'pending') {
                        statusEl.textContent = '等待支付中...';
                        statusEl.className = 'status pending';
                    }
                    
                    console.log('订单状态:', data);
                } catch (error) {
                    console.error('查询状态失败:', error);
                }
            }
            
            // 自动轮询状态
            statusCheckInterval = setInterval(checkStatus, 5000);
            
            console.log('💡 支付页面已加载，订单ID: ${order.order_id}');
        </script>
    </body>
    </html>`;
    
    res.send(html);
});

// 静态文件服务
app.use('/sdk', express.static(path.join(__dirname, 'sdk')));

// 主页 - 演示入口
app.get('/', (req, res) => {
    res.redirect('/demo-integration-example.html');
});

// 演示页面
app.use(express.static(path.join(__dirname, '..')));

// 健康检查接口
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Payment demo server is running',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        version: '1.0.0'
    });
});

// 启动服务器
app.listen(PORT, () => {
    console.log('\n🚀 加密货币支付网关演示服务器已启动!');
    console.log(`📍 服务器地址: http://localhost:${PORT}`);
    console.log(`💚 健康检查: http://localhost:${PORT}/health`);
    console.log(`🎯 演示页面: http://localhost:${PORT}/demo-integration-example.html`);
    console.log(`🔗 Webhook演示: http://localhost:${PORT}/webhook-demo.html`);
    console.log(`📖 SDK文档: http://localhost:${PORT}/sdk/README.md`);
    console.log(`🔑 演示API密钥: test_key_demo_2024_webhook_integration_example`);
    console.log('\n💡 使用说明:');
    console.log('1. 打开演示页面查看一行代码集成示例');
    console.log('2. 打开Webhook演示页面体验完整回调流程');
    console.log('3. 点击购买按钮体验支付流程');
    console.log('4. 在支付页面点击"模拟支付完成"按钮');
    console.log('5. 观察Webhook自动回调和服务开通流程\n');
});

// 优雅关闭
process.on('SIGINT', () => {
    console.log('\n👋 服务器正在关闭...');
    process.exit(0);
});
