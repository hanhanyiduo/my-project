/**
 * 加密货币收款网关 JavaScript SDK
 * 一行代码嵌入收款功能到服务订阅流程
 * 
 * 使用方法：
 * <script src="https://your-domain.com/sdk/crypto-payment-sdk.js"></script>
 * <script>
 *   CryptoPayment.init({
 *     apiKey: 'your-api-key',
 *     baseUrl: 'https://your-payment-gateway.com'
 *   });
 * </script>
 */

(function(global) {
  'use strict';

  // SDK版本
  const SDK_VERSION = '1.0.0';

  // 默认配置
  let config = {
    apiKey: null,
    baseUrl: null,
    theme: 'dark',
    language: 'zh',
    autoRedirect: true,
    onSuccess: null,
    onError: null,
    onCancel: null
  };

  // 创建样式
  function createStyles() {
    const styleId = 'crypto-payment-sdk-styles';
    if (document.getElementById(styleId)) return;

    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      .crypto-payment-modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10000;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
      }

      .crypto-payment-modal.show {
        opacity: 1;
        visibility: visible;
      }

      .crypto-payment-content {
        background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%);
        border-radius: 16px;
        padding: 32px;
        max-width: 400px;
        width: 90%;
        color: white;
        border: 1px solid rgba(0, 255, 136, 0.3);
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
        position: relative;
        transform: scale(0.9);
        transition: transform 0.3s ease;
      }

      .crypto-payment-modal.show .crypto-payment-content {
        transform: scale(1);
      }

      .crypto-payment-close {
        position: absolute;
        top: 16px;
        right: 16px;
        background: none;
        border: none;
        color: #999;
        font-size: 24px;
        cursor: pointer;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: all 0.3s ease;
      }

      .crypto-payment-close:hover {
        color: #fff;
        background: rgba(255, 255, 255, 0.1);
      }

      .crypto-payment-title {
        text-align: center;
        font-size: 24px;
        font-weight: bold;
        margin-bottom: 24px;
        background: linear-gradient(45deg, #00ff88, #00ccff);
        background-clip: text;
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }

      .crypto-payment-info {
        margin-bottom: 24px;
      }

      .crypto-payment-info-item {
        display: flex;
        justify-content: space-between;
        margin-bottom: 12px;
        padding: 12px;
        background: rgba(0, 0, 0, 0.3);
        border-radius: 8px;
        border: 1px solid rgba(0, 255, 136, 0.2);
      }

      .crypto-payment-info-label {
        color: #b0b0b0;
      }

      .crypto-payment-info-value {
        color: #00ff88;
        font-weight: bold;
      }

      .crypto-payment-button {
        width: 100%;
        padding: 16px;
        background: linear-gradient(45deg, #00ff88, #00ccff);
        border: none;
        border-radius: 8px;
        color: #000;
        font-size: 16px;
        font-weight: bold;
        cursor: pointer;
        transition: all 0.3s ease;
        text-decoration: none;
        display: block;
        text-align: center;
        box-shadow: 0 8px 32px rgba(0, 255, 136, 0.3);
      }

      .crypto-payment-button:hover {
        background: linear-gradient(45deg, #00cc6a, #0099cc);
        transform: translateY(-2px);
        box-shadow: 0 12px 40px rgba(0, 255, 136, 0.4);
      }

      .crypto-payment-loading {
        text-align: center;
        padding: 40px;
      }

      .crypto-payment-spinner {
        width: 40px;
        height: 40px;
        border: 3px solid rgba(0, 255, 136, 0.3);
        border-top: 3px solid #00ff88;
        border-radius: 50%;
        animation: crypto-payment-spin 1s linear infinite;
        margin: 0 auto 16px;
      }

      @keyframes crypto-payment-spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }

      .crypto-payment-error {
        background: rgba(255, 68, 68, 0.1);
        border: 1px solid rgba(255, 68, 68, 0.3);
        color: #ff4444;
        padding: 16px;
        border-radius: 8px;
        margin-bottom: 16px;
        text-align: center;
      }

      .crypto-payment-qr {
        text-align: center;
        margin: 20px 0;
      }

      .crypto-payment-qr img {
        max-width: 200px;
        border-radius: 8px;
        border: 2px solid rgba(0, 255, 136, 0.3);
      }

      .crypto-payment-address {
        font-family: monospace;
        font-size: 12px;
        word-break: break-all;
        background: rgba(0, 0, 0, 0.5);
        padding: 12px;
        border-radius: 8px;
        margin: 16px 0;
        border: 1px solid rgba(0, 255, 136, 0.2);
      }

      .crypto-payment-copy-btn {
        background: rgba(0, 255, 136, 0.1);
        border: 1px solid rgba(0, 255, 136, 0.3);
        color: #00ff88;
        padding: 8px 16px;
        border-radius: 6px;
        cursor: pointer;
        font-size: 12px;
        margin-left: 8px;
        transition: all 0.3s ease;
      }

      .crypto-payment-copy-btn:hover {
        background: rgba(0, 255, 136, 0.2);
      }

      .crypto-payment-status {
        text-align: center;
        padding: 20px;
        border-radius: 8px;
        margin: 16px 0;
      }

      .crypto-payment-status.pending {
        background: rgba(255, 193, 7, 0.1);
        border: 1px solid rgba(255, 193, 7, 0.3);
        color: #ffc107;
      }

      .crypto-payment-status.success {
        background: rgba(0, 255, 136, 0.1);
        border: 1px solid rgba(0, 255, 136, 0.3);
        color: #00ff88;
      }

      .crypto-payment-status.failed {
        background: rgba(255, 68, 68, 0.1);
        border: 1px solid rgba(255, 68, 68, 0.3);
        color: #ff4444;
      }
    `;
    document.head.appendChild(style);
  }

  // 创建模态框
  function createModal() {
    const modalId = 'crypto-payment-modal';
    let modal = document.getElementById(modalId);
    
    if (!modal) {
      modal = document.createElement('div');
      modal.id = modalId;
      modal.className = 'crypto-payment-modal';
      document.body.appendChild(modal);
    }
    
    return modal;
  }

  // 显示加载状态
  function showLoading(modal) {
    modal.innerHTML = `
      <div class="crypto-payment-content">
        <button class="crypto-payment-close" onclick="CryptoPayment.close()">&times;</button>
        <div class="crypto-payment-loading">
          <div class="crypto-payment-spinner"></div>
          <div>正在创建支付订单...</div>
        </div>
      </div>
    `;
    modal.classList.add('show');
  }

  // 显示错误
  function showError(modal, message) {
    modal.innerHTML = `
      <div class="crypto-payment-content">
        <button class="crypto-payment-close" onclick="CryptoPayment.close()">&times;</button>
        <div class="crypto-payment-title">支付失败</div>
        <div class="crypto-payment-error">${message}</div>
        <button class="crypto-payment-button" onclick="CryptoPayment.close()">关闭</button>
      </div>
    `;
  }

  // 显示支付界面
  function showPayment(modal, paymentData) {
    const { payment_url, trade_id, order_id, amount, expires_at } = paymentData;
    
    modal.innerHTML = `
      <div class="crypto-payment-content">
        <button class="crypto-payment-close" onclick="CryptoPayment.close()">&times;</button>
        <div class="crypto-payment-title">数字货币支付</div>
        
        <div class="crypto-payment-info">
          <div class="crypto-payment-info-item">
            <span class="crypto-payment-info-label">订单号</span>
            <span class="crypto-payment-info-value">${order_id}</span>
          </div>
          <div class="crypto-payment-info-item">
            <span class="crypto-payment-info-label">支付金额</span>
            <span class="crypto-payment-info-value">${amount} CNY</span>
          </div>
          <div class="crypto-payment-info-item">
            <span class="crypto-payment-info-label">支付方式</span>
            <span class="crypto-payment-info-value">USDT (TRC20)</span>
          </div>
        </div>

        <div class="crypto-payment-status pending">
          等待支付确认...
        </div>

        <a href="${payment_url}" target="_blank" class="crypto-payment-button">
          前往支付页面
        </a>

        <div style="text-align: center; margin-top: 16px; color: #b0b0b0; font-size: 14px;">
          支付完成后将自动确认
        </div>
      </div>
    `;

    // 开始轮询支付状态
    startPaymentStatusPolling(trade_id);
  }

  // 轮询支付状态
  function startPaymentStatusPolling(tradeId) {
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`${config.baseUrl}/api/payment/status/${tradeId}`, {
          headers: {
            'Authorization': `Bearer ${config.apiKey}`
          }
        });

        if (response.ok) {
          const result = await response.json();
          const status = result.data.status;

          if (status === 'paid') {
            clearInterval(pollInterval);
            showPaymentSuccess(result.data);
            if (config.onSuccess) {
              config.onSuccess(result.data);
            }
          } else if (status === 'expired' || status === 'failed') {
            clearInterval(pollInterval);
            showPaymentFailed('支付已过期或失败');
            if (config.onError) {
              config.onError(new Error('支付失败'));
            }
          }
        }
      } catch (error) {
        console.error('轮询支付状态失败:', error);
      }
    }, 3000); // 每3秒轮询一次

    // 5分钟后停止轮询
    setTimeout(() => {
      clearInterval(pollInterval);
    }, 300000);
  }

  // 显示支付成功
  function showPaymentSuccess(paymentData) {
    const modal = document.getElementById('crypto-payment-modal');
    modal.innerHTML = `
      <div class="crypto-payment-content">
        <button class="crypto-payment-close" onclick="CryptoPayment.close()">&times;</button>
        <div class="crypto-payment-title">支付成功</div>
        
        <div class="crypto-payment-status success">
          ✓ 支付已完成，感谢您的购买！
        </div>

        <div class="crypto-payment-info">
          <div class="crypto-payment-info-item">
            <span class="crypto-payment-info-label">订单号</span>
            <span class="crypto-payment-info-value">${paymentData.order_id}</span>
          </div>
          <div class="crypto-payment-info-item">
            <span class="crypto-payment-info-label">支付金额</span>
            <span class="crypto-payment-info-value">${paymentData.actual_amount} USDT</span>
          </div>
          <div class="crypto-payment-info-item">
            <span class="crypto-payment-info-label">交易哈希</span>
            <span class="crypto-payment-info-value" style="font-size: 12px; word-break: break-all;">
              ${paymentData.block_transaction_id || '处理中...'}
            </span>
          </div>
        </div>

        <button class="crypto-payment-button" onclick="CryptoPayment.close()">
          完成
        </button>
      </div>
    `;

    // 3秒后自动关闭（如果配置了自动重定向）
    if (config.autoRedirect) {
      setTimeout(() => {
        CryptoPayment.close();
      }, 3000);
    }
  }

  // 显示支付失败
  function showPaymentFailed(message) {
    const modal = document.getElementById('crypto-payment-modal');
    modal.innerHTML = `
      <div class="crypto-payment-content">
        <button class="crypto-payment-close" onclick="CryptoPayment.close()">&times;</button>
        <div class="crypto-payment-title">支付失败</div>
        
        <div class="crypto-payment-status failed">
          ${message}
        </div>

        <button class="crypto-payment-button" onclick="CryptoPayment.close()">
          关闭
        </button>
      </div>
    `;
  }

  // 复制到剪贴板
  function copyToClipboard(text) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
    } else {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }
  }

  // 主要的SDK对象
  const CryptoPayment = {
    // 初始化SDK
    init: function(options) {
      if (!options.apiKey || !options.baseUrl) {
        throw new Error('API Key 和 Base URL 是必需的');
      }

      config = { ...config, ...options };
      createStyles();
      
      console.log(`CryptoPayment SDK v${SDK_VERSION} 已初始化`);
    },

    // 创建支付
    pay: function(paymentOptions) {
      if (!config.apiKey || !config.baseUrl) {
        throw new Error('请先调用 CryptoPayment.init() 初始化SDK');
      }

      const {
        amount,
        orderId,
        title = '服务订阅',
        description = '',
        metadata = {}
      } = paymentOptions;

      if (!amount || !orderId) {
        throw new Error('amount 和 orderId 是必需的');
      }

      const modal = createModal();
      showLoading(modal);

      // 创建支付订单
      this.createPaymentOrder(amount, orderId, title, description, metadata)
        .then(paymentData => {
          showPayment(modal, paymentData);
        })
        .catch(error => {
          console.error('创建支付订单失败:', error);
          showError(modal, error.message || '创建支付订单失败');
          if (config.onError) {
            config.onError(error);
          }
        });
    },

    // 创建支付订单
    createPaymentOrder: async function(amount, orderId, title, description, metadata) {
      const url = `${config.baseUrl}/api/payment/url`;
      const params = new URLSearchParams({
        amount: amount.toString(),
        order_id: orderId,
        title: title
      });

      const response = await fetch(`${url}?${params}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${config.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || '创建支付订单失败');
      }

      return await response.json();
    },

    // 查询支付状态
    queryStatus: async function(tradeId) {
      const response = await fetch(`${config.baseUrl}/api/payment/status/${tradeId}`, {
        headers: {
          'Authorization': `Bearer ${config.apiKey}`
        }
      });

      if (!response.ok) {
        throw new Error('查询支付状态失败');
      }

      return await response.json();
    },

    // 关闭支付模态框
    close: function() {
      const modal = document.getElementById('crypto-payment-modal');
      if (modal) {
        modal.classList.remove('show');
        setTimeout(() => {
          modal.remove();
        }, 300);
      }
      
      if (config.onCancel) {
        config.onCancel();
      }
    },

    // 设置配置
    configure: function(options) {
      config = { ...config, ...options };
    },

    // 获取当前配置
    getConfig: function() {
      return { ...config };
    },

    // 一行代码支付函数（最简单的使用方式）
    quickPay: function(apiKey, baseUrl, amount, orderId, title = '服务订阅') {
      this.init({ apiKey, baseUrl });
      this.pay({ amount, orderId, title });
    }
  };

  // 导出到全局
  global.CryptoPayment = CryptoPayment;

  // 如果是模块环境，也导出
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CryptoPayment;
  }

  // AMD支持
  if (typeof define === 'function' && define.amd) {
    define([], function() {
      return CryptoPayment;
    });
  }

})(typeof window !== 'undefined' ? window : this);

