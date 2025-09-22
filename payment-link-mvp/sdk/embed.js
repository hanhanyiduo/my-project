/**
 * 加密货币支付网关 - 一行代码嵌入SDK
 * 使用方法: <script src="https://your-domain.com/sdk/embed.js" data-api-key="your_api_key"></script>
 */

(function() {
    'use strict';

    // 配置
    const CONFIG = {
        API_BASE_URL: window.location.origin.includes('localhost') 
            ? 'http://localhost:8080/api' 
            : 'https://api.cryptopay.com/api',
        SDK_VERSION: '1.0.0'
    };

    // 全局命名空间
    window.CryptoPay = window.CryptoPay || {};

    /**
     * 主要的支付SDK类
     */
    class PaymentSDK {
        constructor(apiKey, options = {}) {
            this.apiKey = apiKey;
            this.options = {
                theme: 'light', // light | dark
                language: 'zh-CN', // zh-CN | en-US
                autoClose: true, // 支付成功后自动关闭弹窗
                showQRCode: true, // 显示二维码
                ...options
            };
            
            this.init();
        }

        init() {
            console.log(`🚀 CryptoPay SDK v${CONFIG.SDK_VERSION} 初始化完成`);
            this.injectStyles();
            this.setupEventListeners();
        }

        /**
         * 注入必要的CSS样式
         */
        injectStyles() {
            if (document.getElementById('cryptopay-styles')) return;

            const styles = `
                .cryptopay-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.7);
                    z-index: 99999;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    opacity: 0;
                    visibility: hidden;
                    transition: all 0.3s ease;
                }

                .cryptopay-overlay.show {
                    opacity: 1;
                    visibility: visible;
                }

                .cryptopay-modal {
                    background: white;
                    border-radius: 16px;
                    padding: 0;
                    max-width: 450px;
                    width: 90%;
                    max-height: 90vh;
                    overflow-y: auto;
                    transform: translateY(20px);
                    transition: transform 0.3s ease;
                    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
                }

                .cryptopay-overlay.show .cryptopay-modal {
                    transform: translateY(0);
                }

                .cryptopay-header {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 20px;
                    border-radius: 16px 16px 0 0;
                    position: relative;
                }

                .cryptopay-close {
                    position: absolute;
                    top: 15px;
                    right: 15px;
                    background: none;
                    border: none;
                    color: white;
                    font-size: 24px;
                    cursor: pointer;
                    width: 30px;
                    height: 30px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 50%;
                    transition: background 0.2s;
                }

                .cryptopay-close:hover {
                    background: rgba(255, 255, 255, 0.2);
                }

                .cryptopay-body {
                    padding: 30px;
                    text-align: center;
                }

                .cryptopay-amount {
                    font-size: 2rem;
                    font-weight: bold;
                    color: #2c3e50;
                    margin: 15px 0;
                }

                .cryptopay-qr {
                    width: 250px;
                    height: 250px;
                    margin: 20px auto;
                    border: 2px solid #eee;
                    border-radius: 12px;
                    display: block;
                }

                .cryptopay-address {
                    background: #f8f9fa;
                    padding: 15px;
                    border-radius: 8px;
                    font-family: monospace;
                    font-size: 12px;
                    word-break: break-all;
                    margin: 15px 0;
                    border: 1px solid #dee2e6;
                }

                .cryptopay-status {
                    padding: 10px 20px;
                    border-radius: 25px;
                    font-weight: bold;
                    margin: 20px 0;
                    display: inline-block;
                }

                .cryptopay-status.pending {
                    background: #fff3cd;
                    color: #856404;
                    border: 1px solid #ffeaa7;
                }

                .cryptopay-status.success {
                    background: #d4edda;
                    color: #155724;
                    border: 1px solid #c3e6cb;
                }

                .cryptopay-status.failed {
                    background: #f8d7da;
                    color: #721c24;
                    border: 1px solid #f5c6cb;
                }

                .cryptopay-info {
                    color: #6c757d;
                    font-size: 14px;
                    line-height: 1.5;
                    margin: 15px 0;
                }

                .cryptopay-button {
                    background: #28a745;
                    color: white;
                    border: none;
                    padding: 12px 24px;
                    border-radius: 25px;
                    font-size: 14px;
                    cursor: pointer;
                    margin: 5px;
                    transition: background 0.2s;
                }

                .cryptopay-button:hover {
                    background: #218838;
                }

                .cryptopay-button.secondary {
                    background: #6c757d;
                }

                .cryptopay-button.secondary:hover {
                    background: #545b62;
                }

                .cryptopay-loading {
                    display: inline-block;
                    width: 20px;
                    height: 20px;
                    border: 3px solid #f3f3f3;
                    border-top: 3px solid #3498db;
                    border-radius: 50%;
                    animation: cryptopay-spin 1s linear infinite;
                }

                @keyframes cryptopay-spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }

                @media (max-width: 480px) {
                    .cryptopay-modal {
                        width: 95%;
                        margin: 10px;
                    }
                    
                    .cryptopay-qr {
                        width: 200px;
                        height: 200px;
                    }
                }
            `;

            const styleSheet = document.createElement('style');
            styleSheet.id = 'cryptopay-styles';
            styleSheet.textContent = styles;
            document.head.appendChild(styleSheet);
        }

        /**
         * 设置事件监听器
         */
        setupEventListeners() {
            // 监听支付成功消息
            window.addEventListener('message', (event) => {
                if (event.data.type === 'payment_success') {
                    this.handlePaymentSuccess(event.data);
                }
            });
        }

        /**
         * 创建支付订单
         */
        async createPayment(params) {
            const { amount, orderId, title, callback } = params;

            if (!amount || !orderId || !title) {
                throw new Error('缺少必要参数: amount, orderId, title');
            }

            try {
                const response = await fetch(`${CONFIG.API_BASE_URL}/payment/url?amount=${amount}&order_id=${orderId}&title=${encodeURIComponent(title)}`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (!response.ok) {
                    throw new Error(`API请求失败: ${response.status}`);
                }

                const data = await response.json();
                console.log('📦 支付订单创建成功:', data);
                
                return data;
            } catch (error) {
                console.error('❌ 创建支付订单失败:', error);
                throw error;
            }
        }

        /**
         * 显示支付弹窗
         */
        showPaymentModal(paymentData) {
            // 移除已存在的弹窗
            this.hidePaymentModal();

            const overlay = document.createElement('div');
            overlay.className = 'cryptopay-overlay';
            overlay.id = 'cryptopay-overlay';

            const modal = document.createElement('div');
            modal.className = 'cryptopay-modal';

            modal.innerHTML = `
                <div class="cryptopay-header">
                    <h3 style="margin: 0; font-size: 18px;">${paymentData.title}</h3>
                    <button class="cryptopay-close" onclick="window.CryptoPay.hideModal()">&times;</button>
                </div>
                <div class="cryptopay-body">
                    <div class="cryptopay-amount">¥${paymentData.amount} ≈ ${paymentData.payment_amount} ${paymentData.currency}</div>
                    <div class="cryptopay-status pending" id="cryptopay-status">等待支付中...</div>
                    
                    ${this.options.showQRCode ? `<img src="${paymentData.qr_code}" alt="支付二维码" class="cryptopay-qr">` : ''}
                    
                    <div class="cryptopay-address">
                        <strong>支付地址:</strong><br>
                        ${paymentData.payment_address}
                    </div>
                    
                    <div class="cryptopay-info">
                        <p>请使用USDT钱包扫描二维码或转账到上述地址</p>
                        <p>订单ID: ${paymentData.order_id}</p>
                        <p>交易ID: ${paymentData.trade_id}</p>
                    </div>
                    
                    <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 20px;">
                        <button class="cryptopay-button" onclick="window.CryptoPay.checkPaymentStatus('${paymentData.trade_id}')">
                            <span id="check-btn-text">检查支付状态</span>
                        </button>
                        <button class="cryptopay-button secondary" onclick="window.CryptoPay.hideModal()">取消支付</button>
                    </div>
                </div>
            `;

            overlay.appendChild(modal);
            document.body.appendChild(overlay);

            // 显示弹窗动画
            setTimeout(() => {
                overlay.classList.add('show');
            }, 10);

            // 存储当前支付数据
            this.currentPayment = paymentData;

            // 开始轮询支付状态
            this.startStatusPolling(paymentData.trade_id);

            return overlay;
        }

        /**
         * 隐藏支付弹窗
         */
        hidePaymentModal() {
            const overlay = document.getElementById('cryptopay-overlay');
            if (overlay) {
                overlay.classList.remove('show');
                setTimeout(() => {
                    overlay.remove();
                }, 300);
            }

            // 停止轮询
            this.stopStatusPolling();
        }

        /**
         * 开始轮询支付状态
         */
        startStatusPolling(tradeId) {
            this.stopStatusPolling(); // 确保没有重复的轮询

            this.statusPollingInterval = setInterval(async () => {
                try {
                    await this.checkPaymentStatus(tradeId);
                } catch (error) {
                    console.error('状态轮询错误:', error);
                }
            }, 5000); // 每5秒检查一次
        }

        /**
         * 停止轮询支付状态
         */
        stopStatusPolling() {
            if (this.statusPollingInterval) {
                clearInterval(this.statusPollingInterval);
                this.statusPollingInterval = null;
            }
        }

        /**
         * 检查支付状态
         */
        async checkPaymentStatus(tradeId) {
            try {
                const response = await fetch(`${CONFIG.API_BASE_URL}/payment/status/${tradeId}`, {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`
                    }
                });

                if (!response.ok) {
                    throw new Error(`状态查询失败: ${response.status}`);
                }

                const data = await response.json();
                this.updatePaymentStatus(data);

                return data;
            } catch (error) {
                console.error('❌ 支付状态查询失败:', error);
                throw error;
            }
        }

        /**
         * 更新支付状态显示
         */
        updatePaymentStatus(statusData) {
            const statusEl = document.getElementById('cryptopay-status');
            const checkBtnText = document.getElementById('check-btn-text');

            if (!statusEl) return;

            if (statusData.status === 'success') {
                statusEl.textContent = '支付成功！';
                statusEl.className = 'cryptopay-status success';
                
                if (checkBtnText) {
                    checkBtnText.innerHTML = '✅ 支付成功';
                }

                // 触发成功回调
                this.handlePaymentSuccess({
                    trade_id: statusData.trade_id,
                    order_id: statusData.order_id,
                    amount: statusData.amount,
                    status: 'success'
                });

                // 自动关闭弹窗
                if (this.options.autoClose) {
                    setTimeout(() => {
                        this.hidePaymentModal();
                    }, 2000);
                }

            } else if (statusData.status === 'failed') {
                statusEl.textContent = '支付失败';
                statusEl.className = 'cryptopay-status failed';
                
                if (checkBtnText) {
                    checkBtnText.innerHTML = '❌ 支付失败';
                }

            } else {
                statusEl.textContent = '等待支付中...';
                statusEl.className = 'cryptopay-status pending';
                
                if (checkBtnText) {
                    checkBtnText.innerHTML = '<span class="cryptopay-loading"></span> 检查中...';
                }
            }
        }

        /**
         * 处理支付成功
         */
        handlePaymentSuccess(data) {
            console.log('🎉 支付成功!', data);

            // 停止状态轮询
            this.stopStatusPolling();

            // 触发自定义事件
            const event = new CustomEvent('cryptopay:success', {
                detail: data
            });
            window.dispatchEvent(event);

            // 调用成功回调
            if (this.currentPayment && this.currentPayment.onSuccess) {
                this.currentPayment.onSuccess(data);
            }
        }

        /**
         * 主要的支付方法 - 供外部调用
         */
        async pay(params) {
            try {
                // 显示加载状态
                console.log('🚀 开始创建支付订单...');

                // 创建支付订单
                const paymentData = await this.createPayment(params);

                // 添加回调函数
                paymentData.onSuccess = params.onSuccess;
                paymentData.onError = params.onError;

                // 显示支付弹窗
                this.showPaymentModal(paymentData);

                return paymentData;

            } catch (error) {
                console.error('❌ 支付流程错误:', error);
                
                if (params.onError) {
                    params.onError(error);
                }
                
                throw error;
            }
        }
    }

    /**
     * 自动初始化 - 基于script标签的data属性
     */
    function autoInit() {
        const script = document.currentScript || document.querySelector('script[data-api-key]');
        
        if (script && script.dataset.apiKey) {
            const apiKey = script.dataset.apiKey;
            const options = {
                theme: script.dataset.theme || 'light',
                language: script.dataset.language || 'zh-CN',
                autoClose: script.dataset.autoClose !== 'false',
                showQRCode: script.dataset.showQrCode !== 'false'
            };

            // 创建全局实例
            window.CryptoPay.instance = new PaymentSDK(apiKey, options);
            
            console.log('✨ CryptoPay SDK 自动初始化完成');
        }
    }

    /**
     * 全局方法 - 供HTML直接调用
     */
    window.CryptoPay = {
        // SDK类
        PaymentSDK: PaymentSDK,
        
        // 全局实例
        instance: null,
        
        // 快捷方法
        pay: function(params) {
            if (!this.instance) {
                console.error('❌ CryptoPay SDK 未初始化，请先设置API密钥');
                return;
            }
            return this.instance.pay(params);
        },
        
        hideModal: function() {
            if (this.instance) {
                this.instance.hidePaymentModal();
            }
        },
        
        checkPaymentStatus: function(tradeId) {
            if (this.instance) {
                return this.instance.checkPaymentStatus(tradeId);
            }
        },

        // 手动初始化方法
        init: function(apiKey, options) {
            this.instance = new PaymentSDK(apiKey, options);
            return this.instance;
        }
    };

    // DOM加载完成后自动初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', autoInit);
    } else {
        autoInit();
    }

})();

