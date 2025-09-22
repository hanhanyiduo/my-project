/**
 * 🚀 CryptoPay 一行代码嵌入收款网关 SDK
 * 
 * 使用方法 1 - 自动初始化:
 * <script src="https://your-domain.com/sdk/one-line-embed.js" 
 *         data-api-key="sk_live_your_api_key"
 *         data-base-url="https://your-payment-gateway.com"></script>
 * 
 * 使用方法 2 - 手动初始化:
 * <script src="https://your-domain.com/sdk/one-line-embed.js"></script>
 * <script>
 *   CryptoPay.init({
 *     apiKey: 'sk_live_your_api_key',
 *     baseUrl: 'https://your-payment-gateway.com'
 *   });
 * </script>
 * 
 * 使用方法 3 - 极简一行调用:
 * CryptoPay.quickPay('sk_live_your_api_key', 'https://gateway.com', 299, 'order_123', 'VIP服务');
 * 
 * @version 2.0.0
 * @author CryptoPay Team
 */

(function(global) {
  'use strict';

  const SDK_VERSION = '2.0.0';
  const SDK_NAME = 'CryptoPay One-Line Embed SDK';

  // 默认配置
  let config = {
    apiKey: null,
    baseUrl: null,
    theme: 'modern',           // modern | dark | light
    language: 'zh-CN',         // zh-CN | en-US
    autoClose: true,           // 支付成功后自动关闭弹窗
    timeout: 300000,           // 5分钟超时
    pollInterval: 3000,        // 状态轮询间隔(毫秒)
    showQR: true,              // 显示二维码
    showAddress: true,         // 显示支付地址
    enableCopy: true,          // 启用复制功能
    debug: false,              // 调试模式
    onSuccess: null,           // 成功回调
    onError: null,             // 错误回调
    onCancel: null,            // 取消回调
    onStatusChange: null       // 状态变化回调
  };

  // 状态管理
  let currentPayment = null;
  let statusPollingTimer = null;
  let modalElement = null;

  // 工具函数
  const utils = {
    // 生成唯一ID
    generateId: () => 'cryptopay_' + Math.random().toString(36).substr(2, 9),
    
    // 格式化金额
    formatAmount: (amount, currency = 'CNY') => {
      if (currency === 'CNY') return `¥${parseFloat(amount).toFixed(2)}`;
      return `${parseFloat(amount).toFixed(6)} ${currency}`;
    },

    // 复制到剪贴板
    copyToClipboard: async (text) => {
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          return true;
        } catch (err) {
          console.warn('Clipboard API failed:', err);
        }
      }
      
      // 降级方案
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      try {
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        return successful;
      } catch (err) {
        document.body.removeChild(textArea);
        return false;
      }
    },

    // 显示提示信息
    showToast: (message, type = 'info') => {
      const toast = document.createElement('div');
      toast.className = `cryptopay-toast cryptopay-toast-${type}`;
      toast.textContent = message;
      toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10B981' : type === 'error' ? '#EF4444' : '#3B82F6'};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 500;
        z-index: 100001;
        box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        transform: translateX(100%);
        transition: transform 0.3s ease;
      `;
      
      document.body.appendChild(toast);
      
      // 显示动画
      setTimeout(() => {
        toast.style.transform = 'translateX(0)';
      }, 10);
      
      // 自动隐藏
      setTimeout(() => {
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => {
          if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
          }
        }, 300);
      }, 3000);
    },

    // 日志输出
    log: (message, data = null) => {
      if (config.debug) {
        console.log(`[${SDK_NAME}] ${message}`, data || '');
      }
    },

    // 错误日志
    error: (message, error = null) => {
      console.error(`[${SDK_NAME}] ${message}`, error || '');
    }
  };

  // 样式注入
  function injectStyles() {
    if (document.getElementById('cryptopay-one-line-styles')) return;

    const styles = `
      .cryptopay-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.75);
        backdrop-filter: blur(8px);
        z-index: 100000;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      }

      .cryptopay-overlay.show {
        opacity: 1;
        visibility: visible;
      }

      .cryptopay-modal {
        background: white;
        border-radius: 20px;
        max-width: 480px;
        width: 90%;
        max-height: 90vh;
        overflow: hidden;
        transform: scale(0.9) translateY(20px);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        position: relative;
      }

      .cryptopay-overlay.show .cryptopay-modal {
        transform: scale(1) translateY(0);
      }

      .cryptopay-header {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 24px;
        position: relative;
        text-align: center;
      }

      .cryptopay-header::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        opacity: 0.9;
      }

      .cryptopay-header-content {
        position: relative;
        z-index: 1;
      }

      .cryptopay-title {
        font-size: 20px;
        font-weight: 600;
        margin: 0 0 8px 0;
        line-height: 1.3;
      }

      .cryptopay-subtitle {
        font-size: 14px;
        opacity: 0.9;
        margin: 0;
      }

      .cryptopay-close {
        position: absolute;
        top: 16px;
        right: 16px;
        background: rgba(255, 255, 255, 0.2);
        border: none;
        color: white;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        transition: background 0.2s ease;
        z-index: 2;
      }

      .cryptopay-close:hover {
        background: rgba(255, 255, 255, 0.3);
      }

      .cryptopay-body {
        padding: 32px 24px 24px;
      }

      .cryptopay-amount-section {
        text-align: center;
        margin-bottom: 32px;
        padding: 20px;
        background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
        border-radius: 16px;
        border: 1px solid #e2e8f0;
      }

      .cryptopay-amount-label {
        font-size: 14px;
        color: #64748b;
        margin-bottom: 8px;
        font-weight: 500;
      }

      .cryptopay-amount-value {
        font-size: 32px;
        font-weight: 700;
        color: #1e293b;
        margin-bottom: 4px;
      }

      .cryptopay-amount-crypto {
        font-size: 16px;
        color: #667eea;
        font-weight: 600;
      }

      .cryptopay-qr-section {
        text-align: center;
        margin-bottom: 24px;
      }

      .cryptopay-qr-container {
        display: inline-block;
        padding: 16px;
        background: white;
        border-radius: 16px;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        border: 2px solid #e2e8f0;
        margin-bottom: 16px;
      }

      .cryptopay-qr {
        width: 200px;
        height: 200px;
        border-radius: 8px;
        display: block;
      }

      .cryptopay-address-section {
        margin-bottom: 24px;
      }

      .cryptopay-address-label {
        font-size: 14px;
        font-weight: 600;
        color: #374151;
        margin-bottom: 8px;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .cryptopay-address-container {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 16px;
        position: relative;
      }

      .cryptopay-address {
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        font-size: 12px;
        color: #1e293b;
        word-break: break-all;
        line-height: 1.5;
        margin: 0;
        padding-right: 40px;
      }

      .cryptopay-copy-btn {
        position: absolute;
        top: 12px;
        right: 12px;
        background: #667eea;
        color: white;
        border: none;
        width: 32px;
        height: 32px;
        border-radius: 8px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        transition: all 0.2s ease;
      }

      .cryptopay-copy-btn:hover {
        background: #5a67d8;
        transform: scale(1.05);
      }

      .cryptopay-copy-btn.copied {
        background: #10b981;
      }

      .cryptopay-status-section {
        text-align: center;
        margin-bottom: 24px;
      }

      .cryptopay-status {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 12px 20px;
        border-radius: 25px;
        font-weight: 600;
        font-size: 14px;
        transition: all 0.3s ease;
      }

      .cryptopay-status.pending {
        background: #fef3c7;
        color: #92400e;
        border: 1px solid #fbbf24;
      }

      .cryptopay-status.success {
        background: #d1fae5;
        color: #065f46;
        border: 1px solid #10b981;
      }

      .cryptopay-status.failed {
        background: #fee2e2;
        color: #991b1b;
        border: 1px solid #ef4444;
      }

      .cryptopay-status.expired {
        background: #f3f4f6;
        color: #374151;
        border: 1px solid #9ca3af;
      }

      .cryptopay-spinner {
        width: 16px;
        height: 16px;
        border: 2px solid currentColor;
        border-top: 2px solid transparent;
        border-radius: 50%;
        animation: cryptopay-spin 1s linear infinite;
      }

      @keyframes cryptopay-spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }

      .cryptopay-info {
        background: #f0f9ff;
        border: 1px solid #bae6fd;
        border-radius: 12px;
        padding: 16px;
        margin-bottom: 24px;
      }

      .cryptopay-info-title {
        font-size: 14px;
        font-weight: 600;
        color: #0369a1;
        margin-bottom: 8px;
      }

      .cryptopay-info-content {
        font-size: 13px;
        color: #0369a1;
        line-height: 1.5;
      }

      .cryptopay-actions {
        display: flex;
        gap: 12px;
        justify-content: center;
        flex-wrap: wrap;
      }

      .cryptopay-btn {
        padding: 12px 24px;
        border-radius: 12px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
        border: none;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        min-width: 120px;
        justify-content: center;
      }

      .cryptopay-btn-primary {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
      }

      .cryptopay-btn-primary:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
      }

      .cryptopay-btn-secondary {
        background: #f8fafc;
        color: #64748b;
        border: 1px solid #e2e8f0;
      }

      .cryptopay-btn-secondary:hover {
        background: #f1f5f9;
        color: #475569;
      }

      .cryptopay-btn-success {
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        color: white;
      }

      .cryptopay-timer {
        font-size: 12px;
        color: #64748b;
        text-align: center;
        margin-top: 16px;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
      }

      .cryptopay-loading-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(255, 255, 255, 0.95);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 10;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
      }

      .cryptopay-loading-overlay.show {
        opacity: 1;
        visibility: visible;
      }

      .cryptopay-loading-spinner {
        width: 40px;
        height: 40px;
        border: 3px solid #e2e8f0;
        border-top: 3px solid #667eea;
        border-radius: 50%;
        animation: cryptopay-spin 1s linear infinite;
        margin-bottom: 16px;
      }

      .cryptopay-loading-text {
        font-size: 16px;
        color: #64748b;
        font-weight: 500;
      }

      /* 响应式设计 */
      @media (max-width: 640px) {
        .cryptopay-modal {
          width: 95%;
          margin: 20px;
        }
        
        .cryptopay-body {
          padding: 24px 20px 20px;
        }
        
        .cryptopay-qr {
          width: 160px;
          height: 160px;
        }
        
        .cryptopay-amount-value {
          font-size: 28px;
        }
        
        .cryptopay-actions {
          flex-direction: column;
        }
        
        .cryptopay-btn {
          width: 100%;
        }
      }

      /* 暗色主题 */
      .cryptopay-modal.dark {
        background: #1e293b;
        color: #f1f5f9;
      }

      .cryptopay-modal.dark .cryptopay-amount-section {
        background: linear-gradient(135deg, #334155 0%, #475569 100%);
        border-color: #475569;
      }

      .cryptopay-modal.dark .cryptopay-amount-value {
        color: #f1f5f9;
      }

      .cryptopay-modal.dark .cryptopay-address-container {
        background: #334155;
        border-color: #475569;
      }

      .cryptopay-modal.dark .cryptopay-address {
        color: #e2e8f0;
      }

      .cryptopay-modal.dark .cryptopay-info {
        background: #1e3a8a;
        border-color: #3b82f6;
      }

      .cryptopay-modal.dark .cryptopay-btn-secondary {
        background: #334155;
        color: #cbd5e1;
        border-color: #475569;
      }

      .cryptopay-modal.dark .cryptopay-btn-secondary:hover {
        background: #475569;
        color: #e2e8f0;
      }
    `;

    const styleSheet = document.createElement('style');
    styleSheet.id = 'cryptopay-one-line-styles';
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
  }

  // API 请求封装
  const api = {
    // 创建支付订单
    createPayment: async (params) => {
      const { amount, orderId, title, description = '', metadata = {} } = params;
      
      utils.log('Creating payment order', { amount, orderId, title });
      
      const url = `${config.baseUrl}/api/sdk/payment/url`;
      const queryParams = new URLSearchParams({
        amount: amount.toString(),
        order_id: orderId,
        title: title,
        ...(description && { description })
      });

      const response = await fetch(`${url}?${queryParams}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${config.apiKey}`,
          'Content-Type': 'application/json',
          'User-Agent': `${SDK_NAME}/${SDK_VERSION}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      utils.log('Payment order created successfully', data);
      return data;
    },

    // 查询支付状态
    queryStatus: async (tradeId) => {
      utils.log('Querying payment status', { tradeId });
      
      const response = await fetch(`${config.baseUrl}/api/sdk/payment/status/${tradeId}`, {
        headers: {
          'Authorization': `Bearer ${config.apiKey}`,
          'User-Agent': `${SDK_NAME}/${SDK_VERSION}`
        }
      });

      if (!response.ok) {
        throw new Error(`Status query failed: ${response.status}`);
      }

      const data = await response.json();
      utils.log('Payment status received', data);
      return data;
    }
  };

  // 支付状态轮询
  const polling = {
    start: (tradeId) => {
      polling.stop(); // 确保没有重复轮询
      
      utils.log('Starting status polling', { tradeId, interval: config.pollInterval });
      
      statusPollingTimer = setInterval(async () => {
        try {
          const result = await api.queryStatus(tradeId);
          const status = result.data?.status || result.status;
          
          ui.updateStatus(status, result.data || result);
          
          if (config.onStatusChange) {
            config.onStatusChange(status, result.data || result);
          }

          // 终止条件
          if (status === 'paid' || status === 'success') {
            polling.stop();
            ui.showSuccess(result.data || result);
            if (config.onSuccess) {
              config.onSuccess(result.data || result);
            }
          } else if (status === 'expired' || status === 'failed') {
            polling.stop();
            ui.showError('支付已过期或失败');
            if (config.onError) {
              config.onError(new Error('Payment expired or failed'));
            }
          }
        } catch (error) {
          utils.error('Status polling error', error);
        }
      }, config.pollInterval);

      // 超时保护
      setTimeout(() => {
        if (statusPollingTimer) {
          polling.stop();
          ui.showError('支付超时，请重试');
          if (config.onError) {
            config.onError(new Error('Payment timeout'));
          }
        }
      }, config.timeout);
    },

    stop: () => {
      if (statusPollingTimer) {
        clearInterval(statusPollingTimer);
        statusPollingTimer = null;
        utils.log('Status polling stopped');
      }
    }
  };

  // UI 管理
  const ui = {
    // 显示加载状态
    showLoading: (message = '正在创建支付订单...') => {
      const overlay = ui.createOverlay();
      
      overlay.innerHTML = `
        <div class="cryptopay-modal">
          <div class="cryptopay-loading-overlay show">
            <div class="cryptopay-loading-spinner"></div>
            <div class="cryptopay-loading-text">${message}</div>
          </div>
        </div>
      `;
      
      document.body.appendChild(overlay);
      setTimeout(() => overlay.classList.add('show'), 10);
      
      return overlay;
    },

    // 创建覆盖层
    createOverlay: () => {
      ui.hideModal(); // 移除已存在的模态框
      
      const overlay = document.createElement('div');
      overlay.className = 'cryptopay-overlay';
      overlay.id = 'cryptopay-overlay';
      
      // 点击背景关闭
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          ui.hideModal();
        }
      });
      
      // ESC键关闭
      const handleEsc = (e) => {
        if (e.key === 'Escape') {
          ui.hideModal();
          document.removeEventListener('keydown', handleEsc);
        }
      };
      document.addEventListener('keydown', handleEsc);
      
      modalElement = overlay;
      return overlay;
    },

    // 显示支付界面
    showPayment: (paymentData) => {
      const overlay = ui.createOverlay();
      
      const modalClass = config.theme === 'dark' ? 'cryptopay-modal dark' : 'cryptopay-modal';
      
      overlay.innerHTML = `
        <div class="${modalClass}">
          <div class="cryptopay-header">
            <div class="cryptopay-header-content">
              <h3 class="cryptopay-title">${paymentData.title || '数字货币支付'}</h3>
              <p class="cryptopay-subtitle">请使用USDT钱包完成支付</p>
            </div>
            <button class="cryptopay-close" onclick="CryptoPay.close()">&times;</button>
          </div>
          
          <div class="cryptopay-body">
            <div class="cryptopay-amount-section">
              <div class="cryptopay-amount-label">支付金额</div>
              <div class="cryptopay-amount-value">${utils.formatAmount(paymentData.amount || paymentData.payment_amount)}</div>
              <div class="cryptopay-amount-crypto">
                ${paymentData.payment_amount ? utils.formatAmount(paymentData.payment_amount, 'USDT') : ''}
              </div>
            </div>

            ${config.showQR && paymentData.qr_code ? `
            <div class="cryptopay-qr-section">
              <div class="cryptopay-qr-container">
                <img src="${paymentData.qr_code}" alt="支付二维码" class="cryptopay-qr">
              </div>
              <div style="font-size: 14px; color: #64748b;">扫描二维码完成支付</div>
            </div>
            ` : ''}

            ${config.showAddress && paymentData.payment_address ? `
            <div class="cryptopay-address-section">
              <div class="cryptopay-address-label">
                <span>💰</span>
                <span>支付地址 (USDT-TRC20)</span>
              </div>
              <div class="cryptopay-address-container">
                <div class="cryptopay-address">${paymentData.payment_address}</div>
                ${config.enableCopy ? `
                <button class="cryptopay-copy-btn" onclick="CryptoPay.copyAddress('${paymentData.payment_address}')" title="复制地址">
                  📋
                </button>
                ` : ''}
              </div>
            </div>
            ` : ''}

            <div class="cryptopay-status-section">
              <div class="cryptopay-status pending" id="cryptopay-status">
                <div class="cryptopay-spinner"></div>
                <span>等待支付确认...</span>
              </div>
            </div>

            <div class="cryptopay-info">
              <div class="cryptopay-info-title">💡 支付说明</div>
              <div class="cryptopay-info-content">
                • 请确保使用USDT (TRC20) 网络转账<br>
                • 转账金额必须精确匹配显示金额<br>
                • 支付完成后将自动确认到账<br>
                • 订单有效期：15分钟
              </div>
            </div>

            <div class="cryptopay-actions">
              <button class="cryptopay-btn cryptopay-btn-primary" onclick="CryptoPay.checkStatus('${paymentData.trade_id}')">
                <span>🔄</span>
                <span id="check-btn-text">检查支付状态</span>
              </button>
              <button class="cryptopay-btn cryptopay-btn-secondary" onclick="CryptoPay.close()">
                取消支付
              </button>
            </div>

            <div class="cryptopay-timer" id="cryptopay-timer">
              订单剩余时间：14:59
            </div>
          </div>
        </div>
      `;
      
      document.body.appendChild(overlay);
      setTimeout(() => overlay.classList.add('show'), 10);
      
      // 存储当前支付数据
      currentPayment = paymentData;
      
      // 开始倒计时
      ui.startTimer();
      
      // 开始状态轮询
      if (paymentData.trade_id) {
        polling.start(paymentData.trade_id);
      }
      
      return overlay;
    },

    // 更新支付状态
    updateStatus: (status, data = {}) => {
      const statusEl = document.getElementById('cryptopay-status');
      const checkBtnText = document.getElementById('check-btn-text');
      
      if (!statusEl) return;

      let statusText = '';
      let statusClass = 'cryptopay-status ';
      let buttonText = '检查支付状态';

      switch (status) {
        case 'paid':
        case 'success':
          statusText = '✅ 支付成功！';
          statusClass += 'success';
          buttonText = '支付完成';
          break;
        case 'failed':
          statusText = '❌ 支付失败';
          statusClass += 'failed';
          buttonText = '支付失败';
          break;
        case 'expired':
          statusText = '⏰ 支付已过期';
          statusClass += 'expired';
          buttonText = '支付过期';
          break;
        default:
          statusText = '<div class="cryptopay-spinner"></div><span>等待支付确认...</span>';
          statusClass += 'pending';
          buttonText = '检查中...';
      }

      statusEl.className = statusClass;
      statusEl.innerHTML = statusText;
      
      if (checkBtnText) {
        checkBtnText.textContent = buttonText;
      }
    },

    // 显示成功状态
    showSuccess: (data) => {
      polling.stop();
      
      const statusEl = document.getElementById('cryptopay-status');
      if (statusEl) {
        statusEl.className = 'cryptopay-status success';
        statusEl.innerHTML = '✅ 支付成功！服务即将激活...';
      }

      utils.showToast('支付成功！', 'success');
      
      // 自动关闭
      if (config.autoClose) {
        setTimeout(() => {
          ui.hideModal();
        }, 2000);
      }
    },

    // 显示错误
    showError: (message) => {
      polling.stop();
      
      const statusEl = document.getElementById('cryptopay-status');
      if (statusEl) {
        statusEl.className = 'cryptopay-status failed';
        statusEl.innerHTML = `❌ ${message}`;
      }

      utils.showToast(message, 'error');
    },

    // 开始倒计时
    startTimer: () => {
      let timeLeft = 15 * 60; // 15分钟
      
      const updateTimer = () => {
        const timerEl = document.getElementById('cryptopay-timer');
        if (!timerEl) return;
        
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        
        if (timeLeft > 0) {
          timerEl.textContent = `订单剩余时间：${minutes}:${seconds.toString().padStart(2, '0')}`;
          timeLeft--;
          setTimeout(updateTimer, 1000);
        } else {
          timerEl.textContent = '订单已过期';
          ui.showError('支付已超时');
          polling.stop();
        }
      };
      
      updateTimer();
    },

    // 隐藏模态框
    hideModal: () => {
      const overlay = document.getElementById('cryptopay-overlay');
      if (overlay) {
        overlay.classList.remove('show');
        setTimeout(() => {
          if (overlay.parentNode) {
            overlay.parentNode.removeChild(overlay);
          }
        }, 300);
      }
      
      polling.stop();
      currentPayment = null;
      modalElement = null;
      
      if (config.onCancel) {
        config.onCancel();
      }
    }
  };

  // 主要的 CryptoPay 对象
  const CryptoPay = {
    // 版本信息
    version: SDK_VERSION,
    name: SDK_NAME,

    // 初始化 SDK
    init: (options = {}) => {
      if (!options.apiKey) {
        throw new Error('API Key is required for CryptoPay SDK');
      }
      
      if (!options.baseUrl) {
        throw new Error('Base URL is required for CryptoPay SDK');
      }

      // 验证API密钥格式
      if (!options.apiKey.startsWith('sk_live_')) {
        utils.error('Invalid API key format. API key should start with "sk_live_"');
      }

      config = { ...config, ...options };
      injectStyles();
      
      utils.log(`${SDK_NAME} v${SDK_VERSION} initialized`, {
        apiKey: config.apiKey.substring(0, 16) + '...',
        baseUrl: config.baseUrl,
        theme: config.theme
      });

      return CryptoPay;
    },

    // 创建支付
    pay: async (paymentOptions) => {
      if (!config.apiKey || !config.baseUrl) {
        throw new Error('Please initialize CryptoPay SDK first with CryptoPay.init()');
      }

      const { amount, orderId, title, description, metadata, onSuccess, onError, onCancel } = paymentOptions;

      if (!amount || !orderId || !title) {
        throw new Error('amount, orderId, and title are required');
      }

      // 临时设置回调函数
      const originalCallbacks = {
        onSuccess: config.onSuccess,
        onError: config.onError,
        onCancel: config.onCancel
      };

      if (onSuccess) config.onSuccess = onSuccess;
      if (onError) config.onError = onError;
      if (onCancel) config.onCancel = onCancel;

      try {
        // 显示加载状态
        ui.showLoading('正在创建支付订单...');

        // 创建支付订单
        const paymentData = await api.createPayment({
          amount,
          orderId,
          title,
          description,
          metadata
        });

        // 显示支付界面
        ui.showPayment(paymentData);

        return paymentData;
      } catch (error) {
        utils.error('Payment creation failed', error);
        ui.hideModal();
        
        if (config.onError) {
          config.onError(error);
        }
        
        throw error;
      } finally {
        // 恢复原始回调函数
        config.onSuccess = originalCallbacks.onSuccess;
        config.onError = originalCallbacks.onError;
        config.onCancel = originalCallbacks.onCancel;
      }
    },

    // 极简一行支付（静态方法）
    quickPay: (apiKey, baseUrl, amount, orderId, title, options = {}) => {
      CryptoPay.init({ apiKey, baseUrl, ...options });
      return CryptoPay.pay({ amount, orderId, title });
    },

    // 手动检查支付状态
    checkStatus: async (tradeId) => {
      if (!tradeId && currentPayment) {
        tradeId = currentPayment.trade_id;
      }
      
      if (!tradeId) {
        utils.error('No trade ID available for status check');
        return;
      }

      try {
        const result = await api.queryStatus(tradeId);
        ui.updateStatus(result.data?.status || result.status, result.data || result);
        return result;
      } catch (error) {
        utils.error('Status check failed', error);
        ui.showError('状态查询失败');
        throw error;
      }
    },

    // 复制地址到剪贴板
    copyAddress: async (address) => {
      if (!address && currentPayment) {
        address = currentPayment.payment_address;
      }

      if (!address) {
        utils.showToast('没有可复制的地址', 'error');
        return false;
      }

      try {
        const success = await utils.copyToClipboard(address);
        if (success) {
          utils.showToast('地址已复制到剪贴板', 'success');
          
          // 更新复制按钮状态
          const copyBtn = document.querySelector('.cryptopay-copy-btn');
          if (copyBtn) {
            copyBtn.classList.add('copied');
            copyBtn.innerHTML = '✅';
            setTimeout(() => {
              copyBtn.classList.remove('copied');
              copyBtn.innerHTML = '📋';
            }, 2000);
          }
        } else {
          utils.showToast('复制失败，请手动复制', 'error');
        }
        return success;
      } catch (error) {
        utils.error('Copy failed', error);
        utils.showToast('复制失败', 'error');
        return false;
      }
    },

    // 关闭支付弹窗
    close: () => {
      ui.hideModal();
    },

    // 配置SDK
    configure: (options) => {
      config = { ...config, ...options };
      utils.log('Configuration updated', config);
      return CryptoPay;
    },

    // 获取当前配置
    getConfig: () => ({ ...config }),

    // 获取当前支付信息
    getCurrentPayment: () => currentPayment,

    // 开启调试模式
    debug: (enabled = true) => {
      config.debug = enabled;
      utils.log('Debug mode ' + (enabled ? 'enabled' : 'disabled'));
      return CryptoPay;
    }
  };

  // 自动初始化逻辑
  function autoInit() {
    const script = document.currentScript || 
                  document.querySelector('script[data-api-key]') ||
                  document.querySelector('script[src*="one-line-embed.js"]');
    
    if (script && script.dataset.apiKey) {
      const options = {
        apiKey: script.dataset.apiKey,
        baseUrl: script.dataset.baseUrl || window.location.origin,
        theme: script.dataset.theme || 'modern',
        language: script.dataset.language || 'zh-CN',
        autoClose: script.dataset.autoClose !== 'false',
        debug: script.dataset.debug === 'true'
      };

      try {
        CryptoPay.init(options);
        utils.log('Auto-initialization completed');
      } catch (error) {
        utils.error('Auto-initialization failed', error);
      }
    }
  }

  // 导出到全局
  global.CryptoPay = CryptoPay;

  // 兼容性导出
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CryptoPay;
  }

  if (typeof define === 'function' && define.amd) {
    define([], () => CryptoPay);
  }

  // DOM 加载完成后自动初始化
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoInit);
  } else {
    autoInit();
  }

  // 防止重复加载
  if (global.CryptoPayLoaded) {
    utils.log('SDK already loaded, skipping initialization');
    return;
  }
  global.CryptoPayLoaded = true;

  utils.log(`${SDK_NAME} v${SDK_VERSION} loaded successfully`);

})(typeof window !== 'undefined' ? window : this);

