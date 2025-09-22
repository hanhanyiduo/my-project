/**
 * 模拟开发者后端服务器
 * 用于演示接收Webhook回调并自动开通服务
 */

const express = require('express');
const app = express();
const PORT = 3000;

// 中间件
app.use(express.json());

// 模拟用户数据库
const users = new Map([
    ['user_123', {
        id: 'user_123',
        username: 'demo_user',
        email: 'demo@example.com',
        vip_status: 'basic',
        balance: 0,
        created_at: new Date().toISOString()
    }]
]);

// 模拟订单数据库
const developerOrders = new Map();

// 🎯 核心Webhook接收接口
app.post('/webhook/payment', (req, res) => {
    const webhookData = req.body;
    
    console.log('\n🔔 收到支付成功Webhook:');
    console.log('==========================================');
    console.log(`📦 事件类型: ${webhookData.event}`);
    console.log(`💰 订单ID: ${webhookData.order_id}`);
    console.log(`🆔 交易ID: ${webhookData.trade_id}`);
    console.log(`💵 金额: ¥${webhookData.amount}`);
    console.log(`📝 标题: ${webhookData.title}`);
    console.log(`🔗 交易哈希: ${webhookData.transaction_hash}`);
    console.log(`⏰ 时间: ${webhookData.timestamp}`);
    console.log('==========================================\n');
    
    // 验证Webhook数据
    if (!webhookData.trade_id || !webhookData.order_id || webhookData.status !== 'success') {
        console.error('❌ Webhook数据验证失败');
        return res.status(400).json({ error: 'Invalid webhook data' });
    }
    
    try {
        // 根据订单类型自动开通服务
        const result = processPaymentSuccess(webhookData);
        
        console.log('✅ 服务开通成功:', result);
        
        // 记录订单处理结果
        developerOrders.set(webhookData.trade_id, {
            ...webhookData,
            processed_at: new Date().toISOString(),
            processing_result: result,
            status: 'processed'
        });
        
        // 返回成功响应
        res.json({
            success: true,
            message: '支付处理成功，服务已开通',
            result: result
        });
        
    } catch (error) {
        console.error('❌ 处理支付失败:', error);
        
        // 记录失败订单
        developerOrders.set(webhookData.trade_id, {
            ...webhookData,
            processed_at: new Date().toISOString(),
            error: error.message,
            status: 'failed'
        });
        
        res.status(500).json({
            success: false,
            error: 'Payment processing failed'
        });
    }
});

/**
 * 处理支付成功逻辑 - 自动开通服务
 */
function processPaymentSuccess(webhookData) {
    const { order_id, amount, title } = webhookData;
    
    // 从订单ID中提取用户ID和服务类型
    const orderParts = order_id.split('_');
    const serviceType = orderParts[0]; // basic, pro, enterprise
    const userId = 'user_123'; // 在实际应用中，这个应该从订单数据中获取
    
    const user = users.get(userId);
    if (!user) {
        throw new Error('用户不存在');
    }
    
    let result = {};
    
    // 根据金额和标题判断服务类型
    if (title.includes('基础版') || amount === 29) {
        // 开通基础版
        user.vip_status = 'basic';
        user.vip_expires_at = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30天
        result = {
            action: 'upgrade_to_basic',
            vip_status: 'basic',
            expires_at: user.vip_expires_at,
            message: '基础版VIP已开通，有效期30天'
        };
        
    } else if (title.includes('专业版') || amount === 99) {
        // 开通专业版
        user.vip_status = 'pro';
        user.vip_expires_at = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(); // 90天
        result = {
            action: 'upgrade_to_pro',
            vip_status: 'pro',
            expires_at: user.vip_expires_at,
            message: '专业版VIP已开通，有效期90天'
        };
        
    } else if (title.includes('企业版') || amount === 299) {
        // 开通企业版
        user.vip_status = 'enterprise';
        user.vip_expires_at = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(); // 365天
        result = {
            action: 'upgrade_to_enterprise',
            vip_status: 'enterprise',
            expires_at: user.vip_expires_at,
            message: '企业版VIP已开通，有效期365天'
        };
        
    } else {
        // 充值余额
        user.balance += amount;
        result = {
            action: 'add_balance',
            amount: amount,
            new_balance: user.balance,
            message: `账户余额已增加 ¥${amount}，当前余额 ¥${user.balance}`
        };
    }
    
    // 更新用户数据
    user.updated_at = new Date().toISOString();
    
    // 这里可以添加更多业务逻辑:
    // - 发送确认邮件
    // - 更新数据库
    // - 发送推送通知
    // - 记录操作日志
    // - 触发其他业务流程
    
    return {
        user_id: userId,
        order_id: order_id,
        trade_id: webhookData.trade_id,
        ...result
    };
}

// 查询用户信息接口
app.get('/api/user/:userId', (req, res) => {
    const { userId } = req.params;
    const user = users.get(userId);
    
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({
        user: user,
        current_time: new Date().toISOString()
    });
});

// 查询订单处理记录
app.get('/api/orders', (req, res) => {
    const orders = Array.from(developerOrders.values());
    orders.sort((a, b) => new Date(b.processed_at) - new Date(a.processed_at));
    
    res.json({
        orders: orders,
        total: orders.length
    });
});

// 模拟用户登录检查VIP状态
app.get('/api/check-vip/:userId', (req, res) => {
    const { userId } = req.params;
    const user = users.get(userId);
    
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    const now = new Date();
    const expiresAt = user.vip_expires_at ? new Date(user.vip_expires_at) : null;
    const isVipActive = expiresAt && expiresAt > now;
    
    res.json({
        user_id: userId,
        vip_status: user.vip_status,
        vip_active: isVipActive,
        expires_at: user.vip_expires_at,
        balance: user.balance,
        days_remaining: expiresAt ? Math.ceil((expiresAt - now) / (1000 * 60 * 60 * 24)) : 0
    });
});

// 健康检查接口
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Developer webhook server is running',
        timestamp: new Date().toISOString()
    });
});

// 主页 - 显示系统状态
app.get('/', (req, res) => {
    const orders = Array.from(developerOrders.values());
    const userList = Array.from(users.values());
    
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>开发者后端服务器 - Webhook接收演示</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 40px; background: #f5f5f5; }
            .container { max-width: 1200px; margin: 0 auto; }
            .card { background: white; padding: 20px; margin: 20px 0; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
            .header { background: linear-gradient(45deg, #4facfe, #00f2fe); color: white; text-align: center; }
            .status { padding: 5px 10px; border-radius: 15px; font-size: 12px; font-weight: bold; }
            .status.success { background: #d4edda; color: #155724; }
            .status.pending { background: #fff3cd; color: #856404; }
            table { width: 100%; border-collapse: collapse; }
            th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
            th { background: #f8f9fa; }
            .refresh-btn { background: #007bff; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; }
            .endpoint { background: #f8f9fa; padding: 10px; border-radius: 4px; font-family: monospace; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="card header">
                <h1>🚀 开发者后端服务器</h1>
                <p>Webhook接收演示 - 自动服务开通系统</p>
            </div>
            
            <div class="card">
                <h3>📡 Webhook接收端点</h3>
                <div class="endpoint">POST http://localhost:3000/webhook/payment</div>
                <p>当支付成功时，支付网关会自动调用此接口，传递支付信息并触发服务开通流程。</p>
            </div>
            
            <div class="card">
                <h3>👥 用户状态</h3>
                <table>
                    <tr>
                        <th>用户ID</th>
                        <th>用户名</th>
                        <th>VIP状态</th>
                        <th>账户余额</th>
                        <th>过期时间</th>
                        <th>操作</th>
                    </tr>
                    ${userList.map(user => `
                    <tr>
                        <td>${user.id}</td>
                        <td>${user.username}</td>
                        <td><span class="status success">${user.vip_status}</span></td>
                        <td>¥${user.balance}</td>
                        <td>${user.vip_expires_at ? new Date(user.vip_expires_at).toLocaleString() : '无'}</td>
                        <td><a href="/api/check-vip/${user.id}" target="_blank">查看详情</a></td>
                    </tr>
                    `).join('')}
                </table>
            </div>
            
            <div class="card">
                <h3>📋 订单处理记录</h3>
                <button class="refresh-btn" onclick="location.reload()">刷新</button>
                <table>
                    <tr>
                        <th>处理时间</th>
                        <th>订单ID</th>
                        <th>交易ID</th>
                        <th>金额</th>
                        <th>标题</th>
                        <th>处理结果</th>
                        <th>状态</th>
                    </tr>
                    ${orders.length === 0 ? '<tr><td colspan="7" style="text-align: center; color: #666;">暂无订单记录</td></tr>' : ''}
                    ${orders.slice(0, 10).map(order => `
                    <tr>
                        <td>${new Date(order.processed_at).toLocaleString()}</td>
                        <td>${order.order_id}</td>
                        <td>${order.trade_id.substring(0, 20)}...</td>
                        <td>¥${order.amount}</td>
                        <td>${order.title}</td>
                        <td>${order.processing_result ? order.processing_result.message : order.error || 'N/A'}</td>
                        <td><span class="status ${order.status === 'processed' ? 'success' : 'pending'}">${order.status}</span></td>
                    </tr>
                    `).join('')}
                </table>
            </div>
            
            <div class="card">
                <h3>🔧 API接口</h3>
                <ul>
                    <li><strong>POST /webhook/payment</strong> - 接收支付成功Webhook</li>
                    <li><strong>GET /api/user/:userId</strong> - 查询用户信息</li>
                    <li><strong>GET /api/check-vip/:userId</strong> - 检查VIP状态</li>
                    <li><strong>GET /api/orders</strong> - 查询订单处理记录</li>
                    <li><strong>GET /health</strong> - 健康检查</li>
                </ul>
            </div>
        </div>
    </body>
    </html>`;
    
    res.send(html);
});

// 启动服务器
app.listen(PORT, () => {
    console.log('\n🎯 开发者后端服务器已启动!');
    console.log(`📍 服务器地址: http://localhost:${PORT}`);
    console.log(`📡 Webhook接收地址: http://localhost:${PORT}/webhook/payment`);
    console.log(`👥 用户管理: http://localhost:${PORT}/api/user/user_123`);
    console.log(`📊 系统状态: http://localhost:${PORT}`);
    console.log('\n💡 使用说明:');
    console.log('1. 此服务器模拟开发者的后端系统');
    console.log('2. 当支付完成时，会自动接收Webhook并开通对应服务');
    console.log('3. 支持基础版(¥29)、专业版(¥99)、企业版(¥299)自动开通');
    console.log('4. 其他金额会自动充值到用户余额\n');
});

// 优雅关闭
process.on('SIGINT', () => {
    console.log('\n👋 开发者服务器正在关闭...');
    process.exit(0);
});

