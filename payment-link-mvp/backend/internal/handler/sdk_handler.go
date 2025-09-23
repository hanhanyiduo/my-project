package handler

import (
	"net/http"
	"payment-link-mvp/internal/model"
	"payment-link-mvp/internal/service"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
)

type SDKHandler struct {
	apiKeyService *service.APIKeyService
	userService   *service.UserService
}

func NewSDKHandler(apiKeyService *service.APIKeyService, userService *service.UserService) *SDKHandler {
	return &SDKHandler{
		apiKeyService: apiKeyService,
		userService:   userService,
	}
}

// GetIntegrationCode 获取一行集成代码
func (h *SDKHandler) GetIntegrationCode(c *gin.Context) {
	user, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "用户未认证"})
		return
	}

	userModel := user.(model.User)

	// 获取用户的API密钥
	apiKeys, err := h.apiKeyService.ListAPIKeys(userModel.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "获取API密钥失败"})
		return
	}

	if len(apiKeys) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "请先创建API密钥"})
		return
	}

	// 使用第一个活跃的API密钥
	var activeAPIKey *model.APIKey
	for _, key := range apiKeys {
		if key.Status == "active" {
			activeAPIKey = &key
			break
		}
	}

	if activeAPIKey == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "没有可用的API密钥"})
		return
	}

	// 获取基础URL（从配置或请求中获取）
	baseURL := c.Query("base_url")
	if baseURL == "" {
		// 默认使用当前请求的域名
		scheme := "http"
		if c.Request.TLS != nil {
			scheme = "https"
		}
		baseURL = scheme + "://" + c.Request.Host
	}

	// 生成集成代码
	integrationCode := map[string]interface{}{
		"one_line_auto": gin.H{
			"title":       "一行代码自动初始化",
			"description": "最简单的集成方式，自动初始化SDK",
			"code": `<script src="` + baseURL + `/sdk/one-line-embed.js" 
        data-api-key="` + activeAPIKey.KeyPrefix + `..."
        data-base-url="` + baseURL + `"></script>`,
			"html_example": `<!-- 在您的HTML页面中添加以下代码 -->
<script src="` + baseURL + `/sdk/one-line-embed.js" 
        data-api-key="` + activeAPIKey.KeyPrefix + `..."
        data-base-url="` + baseURL + `"
        data-theme="modern"
        data-debug="false"></script>

<!-- 然后在任何地方调用支付 -->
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
</script>`,
		},
		"manual_init": gin.H{
			"title":       "手动初始化",
			"description": "更灵活的初始化方式，可以自定义配置",
			"code": `<script src="` + baseURL + `/sdk/one-line-embed.js"></script>
<script>
  CryptoPay.init({
    apiKey: '` + activeAPIKey.KeyPrefix + `...',
    baseUrl: '` + baseURL + `'
  });
</script>`,
			"javascript_example": `// 1. 引入SDK
<script src="` + baseURL + `/sdk/one-line-embed.js"></script>

// 2. 初始化SDK
CryptoPay.init({
    apiKey: '` + activeAPIKey.KeyPrefix + `...',
    baseUrl: '` + baseURL + `',
    theme: 'modern',
    language: 'zh-CN',
    autoClose: true,
    onSuccess: function(paymentData) {
        console.log('支付成功:', paymentData);
        // 处理支付成功逻辑
        activateUserService(paymentData.order_id);
    },
    onError: function(error) {
        console.error('支付失败:', error);
        // 处理支付失败逻辑
    }
});

// 3. 创建支付
CryptoPay.pay({
    amount: 299,
    orderId: 'order_' + Date.now(),
    title: 'VIP服务订阅',
    description: '月度VIP会员服务',
    metadata: {
        userId: 'user_123',
        planType: 'vip'
    }
});`,
		},
		"quick_pay": gin.H{
			"title":       "极简一行调用",
			"description": "最快速的支付调用方式",
			"code": `CryptoPay.quickPay('` + activeAPIKey.KeyPrefix + `...', '` + baseURL + `', 299, 'order_123', 'VIP服务');`,
			"usage_example": `// 极简一行支付调用
CryptoPay.quickPay(
    '` + activeAPIKey.KeyPrefix + `...',        // API密钥
    '` + baseURL + `',          // 网关地址
    299,                          // 金额(CNY)
    'order_' + Date.now(),       // 订单ID
    'VIP服务订阅'                // 服务名称
);

// 或者在按钮点击事件中
<button onclick="CryptoPay.quickPay('` + activeAPIKey.KeyPrefix + `...', '` + baseURL + `', 299, 'order_' + Date.now(), 'VIP服务')">
    立即购买 - ¥299
</button>`,
		},
		"react_example": gin.H{
			"title":       "React组件示例",
			"description": "在React应用中使用CryptoPay",
			"code": `import { useEffect } from 'react';

function PaymentButton({ amount, title }) {
  useEffect(() => {
    // 动态加载SDK
    const script = document.createElement('script');
    script.src = '` + baseURL + `/sdk/one-line-embed.js';
    script.onload = () => {
      window.CryptoPay.init({
        apiKey: '` + activeAPIKey.KeyPrefix + `...',
        baseUrl: '` + baseURL + `'
      });
    };
    document.head.appendChild(script);
  }, []);

  const handlePay = () => {
    window.CryptoPay.pay({
      amount,
      orderId: 'order_' + Date.now(),
      title,
      onSuccess: (data) => {
        console.log('支付成功:', data);
        // 处理成功逻辑
      }
    });
  };

  return (
    <button onClick={handlePay}>
      购买 {title} - ¥{amount}
    </button>
  );
}`,
		},
		"nodejs_webhook": gin.H{
			"title":       "Node.js回调处理",
			"description": "后端接收支付成功回调的示例代码",
			"code": `// Express.js 回调处理示例
app.post('/payment/webhook', (req, res) => {
  const { order_id, trade_id, status, amount } = req.body;
  
  if (status === 'success') {
    // 激活用户服务
    await activateUserService(order_id, amount);
    
    // 发送确认邮件
    await sendConfirmationEmail(order_id);
    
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
}`,
		},
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "获取集成代码成功",
		"data": gin.H{
			"user_id":        userModel.ID,
			"api_key_prefix": activeAPIKey.KeyPrefix,
			"base_url":       baseURL,
			"integration":    integrationCode,
			"sdk_info": gin.H{
				"version":     "2.0.0",
				"cdn_url":     baseURL + "/sdk/one-line-embed.js",
				"docs_url":    baseURL + "/docs/sdk",
				"examples":    baseURL + "/sdk/examples/",
				"support_url": baseURL + "/support",
			},
		},
	})
}

// GetWebhookConfig 获取Webhook配置示例
func (h *SDKHandler) GetWebhookConfig(c *gin.Context) {
	user, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "用户未认证"})
		return
	}

	userModel := user.(model.User)

	// 获取基础URL
	baseURL := c.Query("base_url")
	if baseURL == "" {
		scheme := "http"
		if c.Request.TLS != nil {
			scheme = "https"
		}
		baseURL = scheme + "://" + c.Request.Host
	}

	webhookConfig := map[string]interface{}{
		"callback_format": gin.H{
			"description": "支付成功后，系统会向您配置的回调URL发送POST请求",
			"method":      "POST",
			"headers": gin.H{
				"Content-Type":         "application/json",
				"X-Callback-Signature": "HMAC-SHA256签名",
				"X-Callback-Timestamp": "Unix时间戳",
				"User-Agent":           "CryptoPay-Webhook/2.0",
			},
			"body_example": gin.H{
				"payment_link_id":        1,
				"order_id":               "order_1234567890",
				"trade_id":               "trade_abc123def456",
				"amount":                 299.00,
				"actual_amount":          299.00,
				"status":                 "success",
				"transfer_id":            "transfer_xyz789",
				"from_address":           "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE",
				"to_address":             "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t",
				"transfer_amount":        298.00,
				"transaction_hash":       "0x1234567890abcdef...",
				"timestamp":              1640995200,
			},
		},
		"signature_verification": gin.H{
			"description": "验证回调请求的签名以确保安全性",
			"algorithm":   "HMAC-SHA256",
			"secret":      "您的回调密钥(在管理后台配置)",
			"nodejs_example": `const crypto = require('crypto');

function verifyWebhookSignature(payload, signature, secret) {
    const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(payload)
        .digest('hex');
    
    return signature === expectedSignature;
}

// 使用示例
app.post('/payment/webhook', (req, res) => {
    const signature = req.headers['x-callback-signature'];
    const payload = JSON.stringify(req.body);
    const secret = process.env.WEBHOOK_SECRET;
    
    if (!verifyWebhookSignature(payload, signature, secret)) {
        return res.status(401).json({ error: 'Invalid signature' });
    }
    
    // 处理回调数据
    const { order_id, status } = req.body;
    if (status === 'success') {
        // 激活用户服务
        activateUserService(order_id);
    }
    
    res.json({ message: 'success' });
});`,
			"php_example": `<?php
function verifyWebhookSignature($payload, $signature, $secret) {
    $expectedSignature = hash_hmac('sha256', $payload, $secret);
    return hash_equals($signature, $expectedSignature);
}

// 使用示例
$signature = $_SERVER['HTTP_X_CALLBACK_SIGNATURE'];
$payload = file_get_contents('php://input');
$secret = $_ENV['WEBHOOK_SECRET'];

if (!verifyWebhookSignature($payload, $signature, $secret)) {
    http_response_code(401);
    echo json_encode(['error' => 'Invalid signature']);
    exit;
}

$data = json_decode($payload, true);
if ($data['status'] === 'success') {
    // 激活用户服务
    activateUserService($data['order_id']);
}

echo json_encode(['message' => 'success']);
?>`,
		},
		"status_codes": gin.H{
			"success": gin.H{
				"code":        200,
				"description": "回调处理成功",
				"response":    gin.H{"message": "success"},
			},
			"error": gin.H{
				"code":        400,
				"description": "回调处理失败",
				"response":    gin.H{"error": "处理失败原因"},
			},
		},
		"retry_policy": gin.H{
			"description":    "如果回调失败，系统会自动重试",
			"max_retries":    3,
			"retry_interval": "1分钟、5分钟、15分钟",
			"timeout":        "30秒",
		},
		"configuration_url": baseURL + "/admin/webhook",
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "获取Webhook配置成功",
		"data": gin.H{
			"user_id":        userModel.ID,
			"webhook_config": webhookConfig,
		},
	})
}

// GenerateTestOrder 生成测试订单
func (h *SDKHandler) GenerateTestOrder(c *gin.Context) {
	user, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "用户未认证"})
		return
	}

	userModel := user.(model.User)

	var req struct {
		Amount      float64 `json:"amount" binding:"required,gt=0"`
		Title       string  `json:"title" binding:"required"`
		Description string  `json:"description"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "请求参数错误: " + err.Error()})
		return
	}

	// 生成测试订单ID
	testOrderID := "test_" + strconv.FormatUint(uint64(userModel.ID), 10) + "_" + strconv.FormatInt(time.Now().Unix(), 10)

	testOrder := gin.H{
		"order_id":    testOrderID,
		"amount":      req.Amount,
		"title":       req.Title,
		"description": req.Description,
		"currency":    "CNY",
		"status":      "pending",
		"test_mode":   true,
		"created_at":  c.GetTime("timestamp"),
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "测试订单生成成功",
		"data":    testOrder,
	})
}


