import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Button,
  TextField,
  Card,
  CardContent,
  Chip,
  Divider,
  Alert,
  Tab,
  Tabs,
  IconButton,
  Tooltip,
  Switch,
  FormControlLabel,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from '@mui/material';
import {
  ContentCopy,
  PlayArrow,
  Code,
  AccountBalanceWallet,
  Security,
  Speed,
  AutoFixHigh,
  Refresh
} from '@mui/icons-material';
import { useLanguage } from '../contexts/LanguageContext';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const LiveSDKDemoPage: React.FC = () => {
  const { t } = useLanguage();
  const [tabValue, setTabValue] = useState(0);
  const [productName, setProductName] = useState('Premium Service Subscription');
  const [productPrice, setProductPrice] = useState('99.99');
  const [currency, setCurrency] = useState('USDT');
  const [autoRedirect, setAutoRedirect] = useState(true);
  const [showWebhook, setShowWebhook] = useState(true);
  const [sdkKey] = useState('pk_live_51234567890abcdef');
  const [integrationCode, setIntegrationCode] = useState('');
  const [isLiveDemo, setIsLiveDemo] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'pending' | 'success' | 'failed'>('idle');
  const [walletAddress, setWalletAddress] = useState('');
  const [txHash, setTxHash] = useState('');
  const [countdown, setCountdown] = useState(0);

  // 生成集成代码
  useEffect(() => {
    const code = `<!-- 🚀 一行代码嵌入收款网关 -->
<script src="https://sdk.cryptopay.dev/v1/embed.js"></script>
<script>
  CryptoPay.init({
    apiKey: "${sdkKey}",
    product: {
      name: "${productName}",
      price: ${productPrice},
      currency: "${currency}"
    },
    options: {
      autoRedirect: ${autoRedirect},
      webhook: "${showWebhook ? 'https://your-api.com/webhook/payment' : 'false'}",
      theme: "dark",
      position: "bottom-right"
    },
    onSuccess: (payment) => {
      console.log('Payment successful:', payment);
      // 自动激活用户服务
      activateUserService(payment.orderId);
    }
  });
  
  // 一行代码激活收款按钮
  CryptoPay.render('#payment-button');
</script>

<!-- HTML中只需要一个容器 -->
<div id="payment-button"></div>`;
    
    setIntegrationCode(code);
  }, [productName, productPrice, currency, autoRedirect, showWebhook, sdkKey]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(integrationCode);
  };

  // 倒计时效果
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // 模拟数字货币支付流程
  const simulatePayment = async () => {
    setPaymentStatus('pending');
    setCountdown(15); // 15秒倒计时
    
    // 模拟生成钱包地址
    const mockAddress = 'TRX7J2G8K9L3M4N5P6Q7R8S9T1U2V3W4X5Y6Z7';
    setWalletAddress(mockAddress);
    
    // 模拟支付确认过程
    setTimeout(() => {
      const mockTxHash = '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890';
      setTxHash(mockTxHash);
      setPaymentStatus('success');
      setCountdown(0);
    }, 8000); // 8秒后确认支付
  };

  const resetDemo = () => {
    setPaymentStatus('idle');
    setWalletAddress('');
    setTxHash('');
    setCountdown(0);
  };

  const handleStartLiveDemo = () => {
    setIsLiveDemo(true);
    // 模拟SDK加载和渲染
    setTimeout(() => {
      const demoContainer = document.getElementById('live-demo-container');
      if (demoContainer) {
        demoContainer.innerHTML = `
          <div style="
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
            border-radius: 12px;
            color: white;
            text-align: center;
            box-shadow: 0 8px 32px rgba(0,0,0,0.3);
          ">
            <h3 style="margin: 0 0 15px 0;">💎 ${productName}</h3>
            <div style="font-size: 32px; font-weight: bold; margin: 15px 0;">
              ${productPrice} ${currency}
            </div>
            <button onclick="handlePayment()" style="
              background: #00ff88;
              color: #000;
              border: none;
              padding: 12px 30px;
              border-radius: 8px;
              font-size: 16px;
              font-weight: bold;
              cursor: pointer;
              margin-top: 15px;
              transition: all 0.3s ease;
            " onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
              🚀 立即购买 (支持USDT/ETH/BTC)
            </button>
          </div>
        `;
        
        // 添加支付处理函数到全局
        (window as any).handlePayment = () => {
          alert('🎉 支付成功！服务已自动激活！\n\n订单ID: ORD-' + Date.now() + '\n支付金额: ' + productPrice + ' ' + currency + '\n状态: 已确认');
        };
      }
    }, 1000);
  };

  const cryptoFeatures = [
    { icon: '⚡', title: '即时到账', desc: '区块链确认后立即到账' },
    { icon: '🔒', title: '安全可靠', desc: '去中心化，无需信任第三方' },
    { icon: '💰', title: '低手续费', desc: '比传统支付节省80%费用' },
    { icon: '🌍', title: '全球支付', desc: '支持全球用户无障碍支付' }
  ];

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* 页面标题 */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography variant="h3" gutterBottom sx={{ 
          background: 'linear-gradient(45deg, #00ff88, #00d4ff)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 'bold'
        }}>
          🚀 一行代码嵌入数字货币收款网关
        </Typography>
        <Typography variant="h6" sx={{ opacity: 0.8, mb: 3 }}>
          开发者专用：自动化出售服务，实时收取数字货币
        </Typography>
        
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mb: 3 }}>
          {cryptoFeatures.map((feature, index) => (
            <Chip
              key={index}
              icon={<span style={{ fontSize: '18px' }}>{feature.icon}</span>}
              label={`${feature.title}: ${feature.desc}`}
              variant="outlined"
              sx={{ 
                borderColor: '#00ff88',
                color: '#00ff88',
                '& .MuiChip-icon': { color: '#00ff88' }
              }}
            />
          ))}
        </Box>
      </Box>

      <Grid container spacing={4}>
        {/* 左侧：配置面板 */}
        <Grid item xs={12} lg={6}>
          <Paper sx={{ p: 3, height: 'fit-content' }}>
            <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <AutoFixHigh sx={{ color: '#00ff88' }} />
              快速配置
            </Typography>
            
            <Box sx={{ mb: 3 }}>
              <TextField
                fullWidth
                label="产品/服务名称"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                sx={{ mb: 2 }}
              />
              
              <Grid container spacing={2}>
                <Grid item xs={8}>
                  <TextField
                    fullWidth
                    label="价格"
                    value={productPrice}
                    onChange={(e) => setProductPrice(e.target.value)}
                    type="number"
                  />
                </Grid>
                <Grid item xs={4}>
                  <FormControl fullWidth>
                    <InputLabel>货币</InputLabel>
                    <Select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      label="货币"
                    >
                      <MenuItem value="USDT">USDT</MenuItem>
                      <MenuItem value="ETH">ETH</MenuItem>
                      <MenuItem value="BTC">BTC</MenuItem>
                      <MenuItem value="USDC">USDC</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Box>

            <Box sx={{ mb: 3 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={autoRedirect}
                    onChange={(e) => setAutoRedirect(e.target.checked)}
                  />
                }
                label="支付成功后自动跳转"
              />
              
              <FormControlLabel
                control={
                  <Switch
                    checked={showWebhook}
                    onChange={(e) => setShowWebhook(e.target.checked)}
                  />
                }
                label="启用Webhook通知"
              />
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* API密钥显示 */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                🔑 API密钥 (演示用)
              </Typography>
              <TextField
                fullWidth
                value={sdkKey}
                disabled
                size="small"
                InputProps={{
                  endAdornment: (
                    <IconButton onClick={() => navigator.clipboard.writeText(sdkKey)}>
                      <ContentCopy />
                    </IconButton>
                  )
                }}
              />
            </Box>

            {/* 实时演示按钮 */}
            <Button
              variant="contained"
              fullWidth
              size="large"
              onClick={handleStartLiveDemo}
              disabled={isLiveDemo}
              sx={{
                background: 'linear-gradient(45deg, #00ff88, #00d4ff)',
                color: '#000',
                fontWeight: 'bold',
                py: 1.5
              }}
              startIcon={<PlayArrow />}
            >
              {isLiveDemo ? '✅ 演示运行中' : '🚀 启动实时演示'}
            </Button>
          </Paper>

          {/* 实时演示区域 */}
          {isLiveDemo && (
            <Paper sx={{ p: 3, mt: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AccountBalanceWallet sx={{ color: '#00ff88' }} />
                实时支付组件演示
              </Typography>
              
              {/* 数字货币支付演示界面 */}
              <Box sx={{ 
                border: '2px solid rgba(0,255,136,0.3)',
                borderRadius: 2,
                p: 3,
                background: 'linear-gradient(135deg, rgba(0,255,136,0.05) 0%, rgba(0,204,255,0.05) 100%)'
              }}>
                {paymentStatus === 'idle' && (
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h6" sx={{ color: '#00ff88', mb: 2 }}>
                      💰 {productName}
                    </Typography>
                    <Typography variant="h4" sx={{ mb: 3, color: '#fff' }}>
                      {productPrice} {currency}
                    </Typography>
                    <Button
                      variant="contained"
                      size="large"
                      onClick={simulatePayment}
                      sx={{
                        background: 'linear-gradient(45deg, #00ff88, #00ccff)',
                        color: '#000',
                        fontWeight: 'bold',
                        px: 4,
                        py: 1.5,
                        '&:hover': {
                          background: 'linear-gradient(45deg, #00cc6a, #0099cc)',
                        }
                      }}
                    >
                      🚀 立即支付
                    </Button>
                  </Box>
                )}

                {paymentStatus === 'pending' && (
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h6" sx={{ color: '#ffaa00', mb: 2 }}>
                      ⏳ 等待支付确认 {countdown > 0 && `(${countdown}s)`}
                    </Typography>
                    <Alert severity="info" sx={{ mb: 3, textAlign: 'left' }}>
                      <strong>支付地址：</strong><br/>
                      <Box sx={{ 
                        fontFamily: 'monospace', 
                        fontSize: '12px', 
                        wordBreak: 'break-all',
                        bgcolor: 'rgba(0,0,0,0.1)',
                        p: 1,
                        borderRadius: 1,
                        mt: 1
                      }}>
                        {walletAddress}
                      </Box>
                    </Alert>
                    <Typography variant="body2" sx={{ opacity: 0.8, mb: 2 }}>
                      请向上述地址转账 {productPrice} {currency}
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
                      <Button variant="outlined" onClick={resetDemo}>
                        取消支付
                      </Button>
                    </Box>
                  </Box>
                )}

                {paymentStatus === 'success' && (
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h6" sx={{ color: '#00ff88', mb: 2 }}>
                      ✅ 支付成功！
                    </Typography>
                    <Alert severity="success" sx={{ mb: 3, textAlign: 'left' }}>
                      <strong>交易哈希：</strong><br/>
                      <Box sx={{ 
                        fontFamily: 'monospace', 
                        fontSize: '12px', 
                        wordBreak: 'break-all',
                        bgcolor: 'rgba(0,0,0,0.1)',
                        p: 1,
                        borderRadius: 1,
                        mt: 1
                      }}>
                        {txHash}
                      </Box>
                    </Alert>
                    <Typography variant="body1" sx={{ mb: 3 }}>
                      🎉 恭喜！您已成功完成 {productPrice} {currency} 的支付
                    </Typography>
                    <Button 
                      variant="contained" 
                      onClick={resetDemo}
                      sx={{
                        background: 'linear-gradient(45deg, #00ff88, #00ccff)',
                        color: '#000',
                        fontWeight: 'bold'
                      }}
                    >
                      重新演示
                    </Button>
                  </Box>
                )}
              </Box>
            </Paper>
          )}
        </Grid>

        {/* 右侧：代码展示 */}
        <Grid item xs={12} lg={6}>
          <Paper sx={{ height: 'fit-content' }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
                <Tab label="🔥 一行代码集成" />
                <Tab label="📝 完整示例" />
                <Tab label="🎯 高级配置" />
              </Tabs>
            </Box>

            <TabPanel value={tabValue} index={0}>
              <Box sx={{ position: 'relative' }}>
                <Typography variant="h6" gutterBottom sx={{ color: '#00ff88' }}>
                  ⚡ 超简单集成 - 只需一行代码！
                </Typography>
                
                <Alert severity="success" sx={{ mb: 2 }}>
                  <strong>核心价值：</strong> 开发者无需了解区块链技术，一行代码即可接入数字货币支付！
                </Alert>

                <Box sx={{ 
                  bgcolor: '#1a1a1a', 
                  p: 2, 
                  borderRadius: 1, 
                  position: 'relative',
                  border: '1px solid #00ff88'
                }}>
                  <Tooltip title="复制代码">
                    <IconButton
                      onClick={handleCopyCode}
                      sx={{ 
                        position: 'absolute', 
                        top: 8, 
                        right: 8,
                        color: '#00ff88'
                      }}
                    >
                      <ContentCopy />
                    </IconButton>
                  </Tooltip>
                  
                  <pre style={{ 
                    color: '#00ff88', 
                    fontSize: '14px', 
                    margin: 0,
                    fontFamily: 'Monaco, monospace'
                  }}>
{`<!-- 🚀 史上最简单的数字货币收款集成 -->
<script src="https://sdk.cryptopay.dev/v1/embed.js"></script>
<script>
  // 一行代码初始化
  CryptoPay.init({
    apiKey: "${sdkKey}",
    product: {
      name: "${productName}",
      price: ${productPrice},
      currency: "${currency}"
    }
  });
  
  // 一行代码渲染支付按钮
  CryptoPay.render('#payment-btn');
</script>

<!-- HTML中只需要一个div -->
<div id="payment-btn"></div>`}
                  </pre>
                </Box>

                <Typography variant="body2" sx={{ mt: 2, opacity: 0.8 }}>
                  💡 <strong>就是这么简单！</strong> 用户点击按钮 → 扫码支付 → 自动确认 → 服务激活
                </Typography>
              </Box>
            </TabPanel>

            <TabPanel value={tabValue} index={1}>
              <Box sx={{ position: 'relative' }}>
                <Typography variant="h6" gutterBottom sx={{ color: '#00ff88' }}>
                  📝 完整集成示例
                </Typography>
                
                <Box sx={{ 
                  bgcolor: '#1a1a1a', 
                  p: 2, 
                  borderRadius: 1, 
                  position: 'relative',
                  maxHeight: 500,
                  overflow: 'auto'
                }}>
                  <Tooltip title="复制完整代码">
                    <IconButton
                      onClick={handleCopyCode}
                      sx={{ 
                        position: 'absolute', 
                        top: 8, 
                        right: 8,
                        color: '#00ff88'
                      }}
                    >
                      <ContentCopy />
                    </IconButton>
                  </Tooltip>
                  
                  <pre style={{ 
                    color: '#00ff88', 
                    fontSize: '12px', 
                    margin: 0,
                    fontFamily: 'Monaco, monospace'
                  }}>
                    {integrationCode}
                  </pre>
                </Box>
              </Box>
            </TabPanel>

            <TabPanel value={tabValue} index={2}>
              <Typography variant="h6" gutterBottom sx={{ color: '#00ff88' }}>
                🎯 高级功能配置
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Card sx={{ p: 2, bgcolor: 'rgba(0,255,136,0.05)' }}>
                    <Typography variant="subtitle2" gutterBottom sx={{ color: '#00ff88' }}>
                      🔔 Webhook通知
                    </Typography>
                    <Typography variant="body2" sx={{ fontSize: '12px' }}>
                      支付成功后自动通知您的服务器，实现服务自动激活
                    </Typography>
                  </Card>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Card sx={{ p: 2, bgcolor: 'rgba(0,255,136,0.05)' }}>
                    <Typography variant="subtitle2" gutterBottom sx={{ color: '#00ff88' }}>
                      🎨 自定义主题
                    </Typography>
                    <Typography variant="body2" sx={{ fontSize: '12px' }}>
                      支付组件完全匹配您的网站设计风格
                    </Typography>
                  </Card>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Card sx={{ p: 2, bgcolor: 'rgba(0,255,136,0.05)' }}>
                    <Typography variant="subtitle2" gutterBottom sx={{ color: '#00ff88' }}>
                      🔒 安全验证
                    </Typography>
                    <Typography variant="body2" sx={{ fontSize: '12px' }}>
                      多重签名验证，确保每笔交易100%安全
                    </Typography>
                  </Card>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Card sx={{ p: 2, bgcolor: 'rgba(0,255,136,0.05)' }}>
                    <Typography variant="subtitle2" gutterBottom sx={{ color: '#00ff88' }}>
                      📊 实时监控
                    </Typography>
                    <Typography variant="body2" sx={{ fontSize: '12px' }}>
                      实时查看支付状态和交易数据统计
                    </Typography>
                  </Card>
                </Grid>
              </Grid>
            </TabPanel>
          </Paper>

          {/* 特性展示 */}
          <Paper sx={{ p: 3, mt: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Speed sx={{ color: '#00ff88' }} />
              为什么选择我们的SDK？
            </Typography>
            
            <Grid container spacing={2}>
              {[
                { icon: '⚡', title: '极速集成', desc: '5分钟完成集成，立即开始收款' },
                { icon: '🔒', title: '企业级安全', desc: '银行级加密，资金安全有保障' },
                { icon: '💰', title: '费率超低', desc: '手续费仅0.5%，比传统支付省80%' },
                { icon: '🌍', title: '全球覆盖', desc: '支持全球200+国家用户支付' },
                { icon: '📱', title: '移动优先', desc: '完美适配手机端支付体验' },
                { icon: '🔧', title: '开发友好', desc: '详细文档，7x24技术支持' }
              ].map((item, index) => (
                <Grid item xs={12} sm={6} key={index}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ 
                      fontSize: '24px',
                      width: 40,
                      height: 40,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: 'rgba(0,255,136,0.1)',
                      borderRadius: '50%'
                    }}>
                      {item.icon}
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" sx={{ color: '#00ff88' }}>
                        {item.title}
                      </Typography>
                      <Typography variant="body2" sx={{ fontSize: '12px', opacity: 0.8 }}>
                        {item.desc}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>
      </Grid>

      {/* 底部CTA */}
      <Box sx={{ mt: 6, textAlign: 'center' }}>
        <Paper sx={{ p: 4, bgcolor: 'rgba(0,255,136,0.05)', border: '1px solid rgba(0,255,136,0.2)' }}>
          <Typography variant="h5" gutterBottom sx={{ color: '#00ff88' }}>
            🚀 立即开始，5分钟完成集成！
          </Typography>
          <Typography variant="body1" sx={{ mb: 3, opacity: 0.8 }}>
            加入10000+开发者，开始接收数字货币支付
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
            <Button
              variant="contained"
              size="large"
              sx={{
                background: 'linear-gradient(45deg, #00ff88, #00d4ff)',
                color: '#000',
                fontWeight: 'bold',
                px: 4
              }}
            >
              获取API密钥
            </Button>
            <Button
              variant="outlined"
              size="large"
              sx={{
                borderColor: '#00ff88',
                color: '#00ff88'
              }}
            >
              查看完整文档
            </Button>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default LiveSDKDemoPage;
