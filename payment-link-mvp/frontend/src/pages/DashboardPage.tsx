import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  Grid,
  AppBar,
  Toolbar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Chip,
  LinearProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tab,
  Divider,
  Badge,
} from '@mui/material';
import {
  Add as AddIcon,
  ContentCopy as CopyIcon,
  Delete as DeleteIcon,
  Logout as LogoutIcon,
  AdminPanelSettings as AdminIcon,
  Code as CodeIcon,
  PlayArrow as PlayIcon,
  Link as IntegrationIcon,
  Web as WebIcon,
  Settings as SettingsIcon,
  Receipt as ReceiptIcon,
  TrendingUp as TrendingUpIcon,
  AttachMoney as MoneyIcon,
  ShoppingCart as ShoppingCartIcon,
  Webhook as WebhookIcon,
  Assessment as AssessmentIcon,
  History as HistoryIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Pending as PendingIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';

// 声明全局CryptoPay类型
declare global {
  interface Window {
    CryptoPay?: {
      pay: (options: {
        amount: number;
        orderId: string;
        title: string;
        description?: string;
      }) => void;
    };
  }
}

interface PaymentLink {
  id: number;
  title: string;
  amount: number;
  currency: string;
  wallet_address: string;
  link_id: string;
  description: string;
  callback_url?: string; // 添加回调地址字段
  status: string;
  created_at: string;
}

interface PaymentOrder {
  id: number;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  payment_link_title: string;
  created_at: string;
  updated_at: string;
}

interface UserStats {
  total_payment_links: number;
  total_orders: number;
  total_revenue: number;
  pending_orders: number;
  completed_orders: number;
  failed_orders: number;
}

const DashboardPage: React.FC = () => {
  const [paymentLinks, setPaymentLinks] = useState<PaymentLink[]>([]);
  const [paymentOrders, setPaymentOrders] = useState<PaymentOrder[]>([]);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [openSDKDialog, setOpenSDKDialog] = useState(false);
  const [openDemoDialog, setOpenDemoDialog] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [apiKey, setApiKey] = useState('');
  const [createForm, setCreateForm] = useState({
    title: '',
    amount: '',
    currency: 'CNY',
    wallet_address: '',
    description: '',
    callback_url: '', // 添加回调地址字段
  });
  const [creating, setCreating] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchPaymentLinks();
    fetchPaymentOrders();
    fetchUserStats();
    generateApiKey();
  }, []);

  const generateApiKey = () => {
    // 生成用户专用的API密钥（模拟）
    const key = `sk_live_${user?.id || 'user'}_${Math.random().toString(36).substring(2, 15)}`;
    setApiKey(key);
  };

  const fetchPaymentLinks = async () => {
    try {
      const response = await api.get('/api/payment-links');
      console.log('获取支付链接响应:', response.data);
      setPaymentLinks(response.data.payment_links || []);
    } catch (err: any) {
      console.error('获取支付链接失败:', err);
      setError(err.response?.data?.error || '获取支付链接失败');
      setPaymentLinks([]);
    }
  };

  const fetchPaymentOrders = async () => {
    try {
      const response = await api.get('/api/payment/orders');
      console.log('获取订单响应:', response.data);
      setPaymentOrders(response.data.orders || []);
    } catch (err: any) {
      console.error('获取订单失败:', err);
      // 不设置错误，因为这是次要功能
    }
  };

  const fetchUserStats = async () => {
    try {
      // 模拟统计数据，实际应该从后端API获取
      const stats: UserStats = {
        total_payment_links: paymentLinks.length,
        total_orders: paymentOrders.length,
        total_revenue: paymentOrders
          .filter(order => order.status === 'completed')
          .reduce((sum, order) => sum + order.amount, 0),
        pending_orders: paymentOrders.filter(order => order.status === 'pending').length,
        completed_orders: paymentOrders.filter(order => order.status === 'completed').length,
        failed_orders: paymentOrders.filter(order => order.status === 'failed').length,
      };
      setUserStats(stats);
    } catch (err: any) {
      console.error('获取统计数据失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePaymentLink = async () => {
    if (!createForm.title || !createForm.amount || !createForm.wallet_address) {
      setError('请填写必填字段');
      return;
    }

    setCreating(true);
    try {
      const response = await api.post('/api/payment-links', {
        title: createForm.title,
        amount: parseFloat(createForm.amount),
        currency: createForm.currency,
        wallet_address: createForm.wallet_address,
        description: createForm.description,
        callback_url: createForm.callback_url, // 添加回调地址
      });
      
      console.log('创建成功:', response.data);
      
      setOpenCreateDialog(false);
      setCreateForm({
        title: '',
        amount: '',
        currency: 'CNY',
        wallet_address: '',
        description: '',
        callback_url: '',
      });
      
      // 添加延迟确保后端数据已保存
      setTimeout(() => {
        fetchPaymentLinks();
      }, 500);
      
    } catch (err: any) {
      console.error('创建失败:', err);
      setError(err.response?.data?.error || '创建支付链接失败');
    } finally {
      setCreating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // 可以添加一个提示
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('确定要删除这个支付链接吗？')) {
      try {
        await api.delete(`/api/payment-links/${id}`);
        fetchPaymentLinks();
      } catch (err: any) {
        setError(err.response?.data?.error || '删除失败');
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getPaymentUrl = (linkId: string) => {
    return `${window.location.origin}/pay/${linkId}`;
  };

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)',
      color: 'white'
    }}>
      <AppBar 
        position="static" 
        sx={{ 
          background: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(0, 255, 136, 0.3)'
        }}
      >
        <Toolbar>
          <Typography 
            variant="h6" 
            component="div" 
            sx={{ 
              flexGrow: 1,
              color: '#ffffff',
              fontWeight: 'bold'
            }}
          >
            支付链接管理
          </Typography>
          <Typography variant="body2" sx={{ mr: 2, color: '#b0b0b0' }}>
            欢迎，{user?.name}
          </Typography>
          <IconButton 
            color="inherit" 
            onClick={handleLogout}
            sx={{ 
              color: '#00ff88',
              '&:hover': { backgroundColor: 'rgba(0, 255, 136, 0.1)' }
            }}
          >
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4, pb: 4 }}>
        {/* 统计面板 */}
        {userStats && (
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={4}>
              <Card sx={{
                background: 'rgba(26, 26, 46, 0.8)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(0, 255, 136, 0.3)',
                borderRadius: 3,
              }}>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h6" sx={{ color: '#b0b0b0', mb: 1 }}>
                        支付链接
                      </Typography>
                      <Typography variant="h4" sx={{ color: '#00ff88', fontWeight: 'bold' }}>
                        {userStats.total_payment_links}
                      </Typography>
                    </Box>
                    <Box sx={{ 
                      p: 2, 
                      borderRadius: 2, 
                      backgroundColor: 'rgba(0, 255, 136, 0.1)',
                      color: '#00ff88' 
                    }}>
                      <ReceiptIcon fontSize="large" />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={4}>
              <Card sx={{
                background: 'rgba(26, 26, 46, 0.8)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(0, 204, 255, 0.3)',
                borderRadius: 3,
              }}>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h6" sx={{ color: '#b0b0b0', mb: 1 }}>
                        总订单数
                      </Typography>
                      <Typography variant="h4" sx={{ color: '#00ccff', fontWeight: 'bold' }}>
                        {userStats.total_orders}
                      </Typography>
                    </Box>
                    <Box sx={{ 
                      p: 2, 
                      borderRadius: 2, 
                      backgroundColor: 'rgba(0, 204, 255, 0.1)',
                      color: '#00ccff' 
                    }}>
                      <ShoppingCartIcon fontSize="large" />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={6} md={4}>
              <Card sx={{
                background: 'rgba(26, 26, 46, 0.8)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 193, 7, 0.3)',
                borderRadius: 3,
              }}>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h6" sx={{ color: '#b0b0b0', mb: 1 }}>
                        总收入
                      </Typography>
                      <Typography variant="h4" sx={{ color: '#ffc107', fontWeight: 'bold' }}>
                        ¥{userStats.total_revenue.toFixed(2)}
                      </Typography>
                    </Box>
                    <Box sx={{ 
                      p: 2, 
                      borderRadius: 2, 
                      backgroundColor: 'rgba(255, 193, 7, 0.1)',
                      color: '#ffc107' 
                    }}>
                      <MoneyIcon fontSize="large" />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={4} md={4}>
              <Card sx={{
                background: 'rgba(26, 26, 46, 0.8)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(76, 175, 80, 0.3)',
                borderRadius: 3,
              }}>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h6" sx={{ color: '#b0b0b0', mb: 1 }}>
                        已完成
                      </Typography>
                      <Typography variant="h4" sx={{ color: '#4caf50', fontWeight: 'bold' }}>
                        {userStats.completed_orders}
                      </Typography>
                    </Box>
                    <Box sx={{ 
                      p: 2, 
                      borderRadius: 2, 
                      backgroundColor: 'rgba(76, 175, 80, 0.1)',
                      color: '#4caf50' 
                    }}>
                      <CheckCircleIcon fontSize="large" />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={4} md={4}>
              <Card sx={{
                background: 'rgba(26, 26, 46, 0.8)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 152, 0, 0.3)',
                borderRadius: 3,
              }}>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h6" sx={{ color: '#b0b0b0', mb: 1 }}>
                        待支付
                      </Typography>
                      <Typography variant="h4" sx={{ color: '#ff9800', fontWeight: 'bold' }}>
                        {userStats.pending_orders}
                      </Typography>
                    </Box>
                    <Box sx={{ 
                      p: 2, 
                      borderRadius: 2, 
                      backgroundColor: 'rgba(255, 152, 0, 0.1)',
                      color: '#ff9800' 
                    }}>
                      <PendingIcon fontSize="large" />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} sm={4} md={4}>
              <Card sx={{
                background: 'rgba(26, 26, 46, 0.8)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(244, 67, 54, 0.3)',
                borderRadius: 3,
              }}>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="h6" sx={{ color: '#b0b0b0', mb: 1 }}>
                        已失败
                      </Typography>
                      <Typography variant="h4" sx={{ color: '#f44336', fontWeight: 'bold' }}>
                        {userStats.failed_orders}
                      </Typography>
                    </Box>
                    <Box sx={{ 
                      p: 2, 
                      borderRadius: 2, 
                      backgroundColor: 'rgba(244, 67, 54, 0.1)',
                      color: '#f44336' 
                    }}>
                      <CancelIcon fontSize="large" />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}

        {/* 功能选项卡 */}
        <Paper sx={{
          mb: 4,
          background: 'rgba(26, 26, 46, 0.8)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(0, 255, 136, 0.2)',
          borderRadius: 3
        }}>
          <Tabs
            value={activeTab}
            onChange={(_, newValue) => setActiveTab(newValue)}
            sx={{
              '& .MuiTab-root': {
                color: '#b0b0b0',
                fontWeight: 'bold',
                textTransform: 'none',
                fontSize: '1rem',
                '&.Mui-selected': {
                  color: '#00ff88',
                },
              },
              '& .MuiTabs-indicator': {
                backgroundColor: '#00ff88',
              },
            }}
          >
            <Tab icon={<ReceiptIcon />} label="支付链接" />
            <Tab icon={<HistoryIcon />} label="订单历史" />
            <Tab icon={<CodeIcon />} label="一行集成" />
            <Tab icon={<WebhookIcon />} label="Webhook配置" />
          </Tabs>
        </Paper>

        {/* 一行代码集成展示区域 */}
        {activeTab === 2 && (
        <Paper sx={{ 
          p: 4, 
          mb: 4, 
          background: 'linear-gradient(135deg, rgba(138, 43, 226, 0.1), rgba(0, 255, 136, 0.05))',
          border: '1px solid rgba(138, 43, 226, 0.3)',
          borderRadius: 3
        }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Typography variant="h4" sx={{ 
              color: '#ffffff',
              fontWeight: 'bold',
              mb: 2,
              background: 'linear-gradient(45deg, #8a2be2, #00ff88)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              🚀 一行代码嵌入收款网关
            </Typography>
            <Typography variant="h6" sx={{ color: '#b0b0b0', mb: 3 }}>
              让数字货币支付集成变得像使用支付宝一样简单
            </Typography>
            
            {/* 特性展示 */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Box sx={{ 
                    width: 60, 
                    height: 60, 
                    borderRadius: '50%', 
                    background: 'linear-gradient(45deg, #00ff88, #00cc6a)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 1
                  }}>
                    <Typography variant="h6" sx={{ color: '#000', fontWeight: 'bold' }}>1</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ color: '#ffffff', fontWeight: 'bold' }}>
                    一行代码
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#b0b0b0' }}>
                    极简集成
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Box sx={{ 
                    width: 60, 
                    height: 60, 
                    borderRadius: '50%', 
                    background: 'linear-gradient(45deg, #00ccff, #0099cc)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 1
                  }}>
                    <Typography variant="h6" sx={{ color: '#000', fontWeight: 'bold' }}>⚡</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ color: '#ffffff', fontWeight: 'bold' }}>
                    自动生成
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#b0b0b0' }}>
                    收款地址
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Box sx={{ 
                    width: 60, 
                    height: 60, 
                    borderRadius: '50%', 
                    background: 'linear-gradient(45deg, #ff4500, #cc3300)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 1
                  }}>
                    <Typography variant="h6" sx={{ color: '#fff', fontWeight: 'bold' }}>🔔</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ color: '#ffffff', fontWeight: 'bold' }}>
                    自动回调
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#b0b0b0' }}>
                    Webhook通知
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box sx={{ textAlign: 'center' }}>
                  <Box sx={{ 
                    width: 60, 
                    height: 60, 
                    borderRadius: '50%', 
                    background: 'linear-gradient(45deg, #8a2be2, #6a1b9a)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 1
                  }}>
                    <Typography variant="h6" sx={{ color: '#fff', fontWeight: 'bold' }}>🎨</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ color: '#ffffff', fontWeight: 'bold' }}>
                    美观界面
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#b0b0b0' }}>
                    现代设计
                  </Typography>
                </Box>
              </Grid>
            </Grid>

            {/* 快速开始按钮 */}
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<CodeIcon />}
                onClick={() => setOpenSDKDialog(true)}
                sx={{
                  background: 'linear-gradient(45deg, #8a2be2, #6a1b9a)',
                  color: '#ffffff',
                  fontWeight: 'bold',
                  px: 4,
                  py: 1.5,
                  borderRadius: 3,
                  textTransform: 'none',
                  fontSize: '1.1rem',
                  boxShadow: '0 8px 32px rgba(138, 43, 226, 0.3)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #6a1b9a, #4a148c)',
                    boxShadow: '0 12px 40px rgba(138, 43, 226, 0.4)',
                    transform: 'translateY(-2px)'
                  }
                }}
              >
                获取集成代码
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<PlayIcon />}
                onClick={() => setOpenDemoDialog(true)}
                sx={{
                  borderColor: 'rgba(255, 69, 0, 0.5)',
                  color: '#ff4500',
                  fontWeight: 'bold',
                  px: 4,
                  py: 1.5,
                  borderRadius: 3,
                  textTransform: 'none',
                  fontSize: '1.1rem',
                  '&:hover': {
                    borderColor: '#ff4500',
                    backgroundColor: 'rgba(255, 69, 0, 0.1)',
                    transform: 'translateY(-2px)'
                  }
                }}
              >
                在线演示
              </Button>
            </Box>
          </Box>
        </Paper>
        )}

        {/* 订单历史选项卡 */}
        {activeTab === 1 && (
          <Paper sx={{
            mb: 4,
            background: 'rgba(26, 26, 46, 0.8)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(0, 255, 136, 0.2)',
            borderRadius: 3
          }}>
            <Box sx={{ p: 3 }}>
              <Typography variant="h5" sx={{ color: '#ffffff', fontWeight: 'bold', mb: 3 }}>
                订单历史记录
              </Typography>
              
              {paymentOrders.length > 0 ? (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ color: '#b0b0b0', fontWeight: 'bold' }}>订单ID</TableCell>
                        <TableCell sx={{ color: '#b0b0b0', fontWeight: 'bold' }}>支付链接</TableCell>
                        <TableCell sx={{ color: '#b0b0b0', fontWeight: 'bold' }}>金额</TableCell>
                        <TableCell sx={{ color: '#b0b0b0', fontWeight: 'bold' }}>状态</TableCell>
                        <TableCell sx={{ color: '#b0b0b0', fontWeight: 'bold' }}>创建时间</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {paymentOrders.map((order) => (
                        <TableRow key={order.id}>
                          <TableCell sx={{ color: '#ffffff', fontFamily: 'monospace' }}>
                            {order.order_id}
                          </TableCell>
                          <TableCell sx={{ color: '#ffffff' }}>
                            {order.payment_link_title || '未知'}
                          </TableCell>
                          <TableCell sx={{ color: '#00ff88', fontWeight: 'bold' }}>
                            ¥{order.amount}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={
                                order.status === 'completed' ? '已完成' :
                                order.status === 'pending' ? '待支付' :
                                order.status === 'failed' ? '已失败' : order.status
                              }
                              color={
                                order.status === 'completed' ? 'success' :
                                order.status === 'pending' ? 'warning' :
                                order.status === 'failed' ? 'error' : 'default'
                              }
                              size="small"
                              sx={{
                                fontWeight: 'bold',
                                color: order.status === 'completed' ? '#000' : undefined
                              }}
                            />
                          </TableCell>
                          <TableCell sx={{ color: '#b0b0b0' }}>
                            {new Date(order.created_at).toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <HistoryIcon sx={{ fontSize: 64, color: '#666666', mb: 2 }} />
                  <Typography variant="h6" sx={{ color: '#b0b0b0', mb: 1 }}>
                    暂无订单记录
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#666666' }}>
                    当有人通过您的支付链接付款时，订单记录将显示在这里
                  </Typography>
                </Box>
              )}
            </Box>
          </Paper>
        )}

        {/* Webhook配置选项卡 */}
        {activeTab === 3 && (
          <Paper sx={{
            mb: 4,
            background: 'rgba(26, 26, 46, 0.8)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(0, 255, 136, 0.2)',
            borderRadius: 3
          }}>
            <Box sx={{ p: 3 }}>
              <Typography variant="h5" sx={{ color: '#ffffff', fontWeight: 'bold', mb: 3 }}>
                Webhook配置
              </Typography>
              
              <Typography variant="body1" sx={{ color: '#b0b0b0', mb: 3 }}>
                配置Webhook回调地址，当支付状态发生变化时，系统将自动通知您的服务器。
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Paper sx={{ 
                    p: 3, 
                    background: 'rgba(0, 0, 0, 0.3)',
                    border: '1px solid rgba(0, 255, 136, 0.2)'
                  }}>
                    <Typography variant="h6" sx={{ color: '#00ff88', mb: 2 }}>
                      回调地址配置
                    </Typography>
                    <TextField
                      fullWidth
                      label="Webhook URL"
                      placeholder="https://your-domain.com/webhook"
                      variant="outlined"
                      sx={{
                        mb: 2,
                        '& .MuiOutlinedInput-root': {
                          color: '#ffffff',
                          '& fieldset': { borderColor: 'rgba(0, 255, 136, 0.3)' },
                          '&:hover fieldset': { borderColor: 'rgba(0, 255, 136, 0.5)' },
                          '&.Mui-focused fieldset': { borderColor: '#00ff88' },
                        },
                        '& .MuiInputLabel-root': {
                          color: '#b0b0b0',
                          '&.Mui-focused': { color: '#00ff88' },
                        },
                      }}
                    />
                    <Button
                      variant="contained"
                      startIcon={<WebhookIcon />}
                      sx={{
                        background: 'linear-gradient(45deg, #00ff88, #00cc6a)',
                        color: '#000',
                        fontWeight: 'bold',
                        '&:hover': {
                          background: 'linear-gradient(45deg, #00cc6a, #009955)'
                        }
                      }}
                    >
                      保存配置
                    </Button>
                  </Paper>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Paper sx={{ 
                    p: 3, 
                    background: 'rgba(0, 0, 0, 0.3)',
                    border: '1px solid rgba(0, 204, 255, 0.2)'
                  }}>
                    <Typography variant="h6" sx={{ color: '#00ccff', mb: 2 }}>
                      回调数据格式
                    </Typography>
                    <Box sx={{ 
                      background: 'rgba(0, 0, 0, 0.5)',
                      p: 2,
                      borderRadius: 1,
                      fontFamily: 'monospace',
                      fontSize: '0.85rem',
                      color: '#ffffff',
                      overflow: 'auto'
                    }}>
{`{
  "order_id": "order_123",
  "amount": "299.00",
  "status": "completed",
  "trade_id": "trade_456",
  "timestamp": 1640995200
}`}
                    </Box>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<PlayIcon />}
                      sx={{ 
                        mt: 2,
                        borderColor: 'rgba(0, 204, 255, 0.5)',
                        color: '#00ccff',
                        '&:hover': {
                          borderColor: '#00ccff',
                          backgroundColor: 'rgba(0, 204, 255, 0.1)'
                        }
                      }}
                    >
                      测试回调
                    </Button>
                  </Paper>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        )}

        {/* 支付链接选项卡内容 */}
        {activeTab === 0 && (
        <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography 
            variant="h4" 
            component="h1"
            sx={{ 
              color: '#ffffff',
              fontWeight: 'bold'
            }}
          >
            我的支付链接
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            {isAdmin && (
              <Button
                variant="outlined"
                startIcon={<AdminIcon />}
                onClick={() => navigate('/admin')}
                sx={{
                  borderColor: 'rgba(255, 193, 7, 0.5)',
                  color: '#ffc107',
                  fontWeight: 'bold',
                  px: 3,
                  py: 1.5,
                  borderRadius: 3,
                  textTransform: 'none',
                  fontSize: '1rem',
                  '&:hover': {
                    borderColor: '#ffc107',
                    backgroundColor: 'rgba(255, 193, 7, 0.1)',
                    transform: 'translateY(-2px)'
                  }
                }}
              >
                管理后台
              </Button>
            )}
            <Button
              variant="outlined"
              startIcon={<CodeIcon />}
              onClick={() => setOpenSDKDialog(true)}
              sx={{
                borderColor: 'rgba(138, 43, 226, 0.5)',
                color: '#8a2be2',
                fontWeight: 'bold',
                px: 3,
                py: 1.5,
                borderRadius: 3,
                textTransform: 'none',
                fontSize: '1rem',
                '&:hover': {
                  borderColor: '#8a2be2',
                  backgroundColor: 'rgba(138, 43, 226, 0.1)',
                  transform: 'translateY(-2px)'
                }
              }}
            >
              一行集成
            </Button>
            <Button
              variant="outlined"
              startIcon={<PlayIcon />}
              onClick={() => setOpenDemoDialog(true)}
              sx={{
                borderColor: 'rgba(255, 69, 0, 0.5)',
                color: '#ff4500',
                fontWeight: 'bold',
                px: 3,
                py: 1.5,
                borderRadius: 3,
                textTransform: 'none',
                fontSize: '1rem',
                '&:hover': {
                  borderColor: '#ff4500',
                  backgroundColor: 'rgba(255, 69, 0, 0.1)',
                  transform: 'translateY(-2px)'
                }
              }}
            >
              SDK演示
            </Button>
            <Button
              variant="outlined"
              startIcon={<SettingsIcon />}
              onClick={() => navigate('/settings/payment')}
              sx={{
                borderColor: 'rgba(0, 255, 136, 0.5)',
                color: '#00ff88',
                fontWeight: 'bold',
                px: 3,
                py: 1.5,
                borderRadius: 3,
                textTransform: 'none',
                fontSize: '1rem',
                '&:hover': {
                  borderColor: '#00ff88',
                  backgroundColor: 'rgba(0, 255, 136, 0.1)',
                  transform: 'translateY(-2px)'
                }
              }}
            >
              收款配置
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setOpenCreateDialog(true)}
              sx={{
                background: 'linear-gradient(45deg, #00ff88, #00ccff)',
                color: '#000',
                fontWeight: 'bold',
                px: 4,
                py: 1.5,
                borderRadius: 3,
                textTransform: 'none',
                fontSize: '1.1rem',
                boxShadow: '0 8px 32px rgba(0, 255, 136, 0.3)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #00cc6a, #0099cc)',
                  boxShadow: '0 12px 40px rgba(0, 255, 136, 0.4)',
                  transform: 'translateY(-2px)'
                }
              }}
            >
              创建新链接
            </Button>
          </Box>
        </Box>

        {error && (
          <Alert 
            severity="error" 
            sx={{ 
              mb: 3,
              background: 'rgba(255, 68, 68, 0.1)',
              border: '1px solid rgba(255, 68, 68, 0.3)',
              color: '#ff4444'
            }} 
            onClose={() => setError('')}
          >
            {error}
          </Alert>
        )}

        {loading && (
          <Box sx={{ width: '100%', mb: 3 }}>
            <LinearProgress 
              sx={{ 
                height: 4,
                borderRadius: 2,
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                '& .MuiLinearProgress-bar': {
                  background: 'linear-gradient(45deg, #00ff88, #00ccff)'
                }
              }} 
            />
          </Box>
        )}

        <Grid container spacing={3}>
          {(paymentLinks || []).map((link) => (
            <Grid item xs={12} md={6} lg={4} key={link.id}>
              <Card sx={{
                background: 'rgba(26, 26, 46, 0.8)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(0, 255, 136, 0.2)',
                borderRadius: 3,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  borderColor: 'rgba(0, 255, 136, 0.5)',
                  boxShadow: '0 20px 40px rgba(0, 255, 136, 0.2)'
                }
              }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Typography 
                      variant="h6" 
                      component="h2"
                      sx={{ 
                        color: '#ffffff',
                        fontWeight: 'bold'
                      }}
                    >
                      {link.title}
                    </Typography>
                    <Chip
                      label={link.status === 'active' ? '活跃' : '已停用'}
                      color={link.status === 'active' ? 'success' : 'default'}
                      size="small"
                      sx={{
                        background: link.status === 'active' 
                          ? 'linear-gradient(45deg, #00ff88, #00cc6a)' 
                          : 'rgba(255, 255, 255, 0.1)',
                        color: link.status === 'active' ? '#000' : '#b0b0b0',
                        fontWeight: 'bold'
                      }}
                    />
                  </Box>
                  
                  <Typography 
                    variant="h5" 
                    sx={{ 
                      background: 'linear-gradient(45deg, #00ff88, #00ccff)',
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      fontWeight: 'bold',
                      mb: 2
                    }}
                  >
                    {link.amount} {link.currency}
                  </Typography>
                  
                  {link.description && (
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        color: '#b0b0b0',
                        mb: 2,
                        fontStyle: 'italic'
                      }}
                    >
                      {link.description}
                    </Typography>
                  )}
                  
                  <Paper sx={{ 
                    p: 2, 
                    mb: 2, 
                    background: 'rgba(0, 0, 0, 0.3)',
                    border: '1px solid rgba(0, 255, 136, 0.1)'
                  }}>
                    <Typography variant="body2" sx={{ color: '#ffffff' }}>
                      <strong style={{ color: '#00ff88' }}>钱包地址:</strong>
                    </Typography>
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        color: '#b0b0b0',
                        fontFamily: 'monospace',
                        fontSize: '0.8rem',
                        wordBreak: 'break-all'
                      }}
                    >
                      {link.wallet_address}
                    </Typography>
                  </Paper>
                  
                  {link.callback_url && (
                    <Paper sx={{ 
                      p: 2, 
                      mb: 2, 
                      background: 'rgba(0, 0, 0, 0.3)',
                      border: '1px solid rgba(255, 193, 7, 0.1)'
                    }}>
                      <Typography variant="body2" sx={{ color: '#ffffff' }}>
                        <strong style={{ color: '#ffc107' }}>回调地址:</strong>
                      </Typography>
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          color: '#b0b0b0',
                          fontFamily: 'monospace',
                          fontSize: '0.8rem',
                          wordBreak: 'break-all'
                        }}
                      >
                        {link.callback_url}
                      </Typography>
                    </Paper>
                  )}
                  
                  <Typography 
                    variant="caption" 
                    sx={{ 
                      color: '#666666',
                      display: 'block',
                      mb: 2
                    }}
                  >
                    创建时间: {new Date(link.created_at).toLocaleDateString()}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      size="small"
                      startIcon={<CopyIcon />}
                      onClick={() => copyToClipboard(getPaymentUrl(link.link_id))}
                      sx={{
                        background: 'rgba(0, 255, 136, 0.1)',
                        color: '#00ff88',
                        border: '1px solid rgba(0, 255, 136, 0.3)',
                        '&:hover': {
                          background: 'rgba(0, 255, 136, 0.2)',
                          borderColor: 'rgba(0, 255, 136, 0.5)'
                        }
                      }}
                    >
                      复制链接
                    </Button>
                    <Button
                      size="small"
                      startIcon={<DeleteIcon />}
                      onClick={() => handleDelete(link.id)}
                      sx={{
                        background: 'rgba(255, 68, 68, 0.1)',
                        color: '#ff4444',
                        border: '1px solid rgba(255, 68, 68, 0.3)',
                        '&:hover': {
                          background: 'rgba(255, 68, 68, 0.2)',
                          borderColor: 'rgba(255, 68, 68, 0.5)'
                        }
                      }}
                    >
                      删除
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {(!paymentLinks || paymentLinks.length === 0) && !loading && (
          <Box textAlign="center" sx={{ mt: 8 }}>
            <Typography 
              variant="h6" 
              sx={{ 
                color: '#b0b0b0',
                mb: 2
              }}
            >
              还没有支付链接
            </Typography>
            <Typography 
              variant="body2" 
              sx={{ 
                color: '#666666',
                fontStyle: 'italic'
              }}
            >
              点击"创建新链接"开始创建您的第一个支付链接
            </Typography>
          </Box>
        )}
        </Box>
        )}
      </Container>

      {/* 创建支付链接对话框 */}
      <Dialog 
        open={openCreateDialog} 
        onClose={() => setOpenCreateDialog(false)} 
        maxWidth="sm" 
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(26, 26, 46, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(0, 255, 136, 0.3)',
            borderRadius: 3
          }
        }}
      >
        <DialogTitle sx={{ 
          color: '#ffffff',
          borderBottom: '1px solid rgba(0, 255, 136, 0.2)'
        }}>
          创建支付链接
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <TextField
            autoFocus
            margin="dense"
            label="链接标题"
            fullWidth
            variant="outlined"
            value={createForm.title}
            onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
            sx={{ 
              mb: 2,
              '& .MuiOutlinedInput-root': {
                color: '#ffffff',
                '& fieldset': {
                  borderColor: 'rgba(0, 255, 136, 0.3)',
                },
                '&:hover fieldset': {
                  borderColor: 'rgba(0, 255, 136, 0.5)',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#00ff88',
                },
              },
              '& .MuiInputLabel-root': {
                color: '#b0b0b0',
                '&.Mui-focused': {
                  color: '#00ff88',
                },
              },
            }}
          />
          <TextField
            margin="dense"
            label="金额"
            type="number"
            fullWidth
            variant="outlined"
            value={createForm.amount}
            onChange={(e) => setCreateForm({ ...createForm, amount: e.target.value })}
            sx={{ 
              mb: 2,
              '& .MuiOutlinedInput-root': {
                color: '#ffffff',
                '& fieldset': {
                  borderColor: 'rgba(0, 255, 136, 0.3)',
                },
                '&:hover fieldset': {
                  borderColor: 'rgba(0, 255, 136, 0.5)',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#00ff88',
                },
              },
              '& .MuiInputLabel-root': {
                color: '#b0b0b0',
                '&.Mui-focused': {
                  color: '#00ff88',
                },
              },
            }}
          />
          <TextField
            margin="dense"
            label="货币"
            fullWidth
            variant="outlined"
            value={createForm.currency}
            onChange={(e) => setCreateForm({ ...createForm, currency: e.target.value })}
            sx={{ 
              mb: 2,
              '& .MuiOutlinedInput-root': {
                color: '#ffffff',
                '& fieldset': {
                  borderColor: 'rgba(0, 255, 136, 0.3)',
                },
                '&:hover fieldset': {
                  borderColor: 'rgba(0, 255, 136, 0.5)',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#00ff88',
                },
              },
              '& .MuiInputLabel-root': {
                color: '#b0b0b0',
                '&.Mui-focused': {
                  color: '#00ff88',
                },
              },
            }}
          />
          <TextField
            margin="dense"
            label="USDT钱包地址"
            fullWidth
            variant="outlined"
            value={createForm.wallet_address}
            onChange={(e) => setCreateForm({ ...createForm, wallet_address: e.target.value })}
            sx={{ 
              mb: 2,
              '& .MuiOutlinedInput-root': {
                color: '#ffffff',
                '& fieldset': {
                  borderColor: 'rgba(0, 255, 136, 0.3)',
                },
                '&:hover fieldset': {
                  borderColor: 'rgba(0, 255, 136, 0.5)',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#00ff88',
                },
              },
              '& .MuiInputLabel-root': {
                color: '#b0b0b0',
                '&.Mui-focused': {
                  color: '#00ff88',
                },
              },
            }}
          />
          <TextField
            margin="dense"
            label="描述（可选）"
            fullWidth
            variant="outlined"
            multiline
            rows={3}
            value={createForm.description}
            onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
            sx={{
              '& .MuiOutlinedInput-root': {
                color: '#ffffff',
                '& fieldset': {
                  borderColor: 'rgba(0, 255, 136, 0.3)',
                },
                '&:hover fieldset': {
                  borderColor: 'rgba(0, 255, 136, 0.5)',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#00ff88',
                },
              },
              '& .MuiInputLabel-root': {
                color: '#b0b0b0',
                '&.Mui-focused': {
                  color: '#00ff88',
                },
              },
            }}
          />
          <TextField
            margin="dense"
            label="回调地址（可选）"
            fullWidth
            variant="outlined"
            placeholder="https://your-domain.com/callback"
            value={createForm.callback_url}
            onChange={(e) => setCreateForm({ ...createForm, callback_url: e.target.value })}
            sx={{
              mb: 2,
              '& .MuiOutlinedInput-root': {
                color: '#ffffff',
                '& fieldset': {
                  borderColor: 'rgba(0, 255, 136, 0.3)',
                },
                '&:hover fieldset': {
                  borderColor: 'rgba(0, 255, 136, 0.5)',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#00ff88',
                },
              },
              '& .MuiInputLabel-root': {
                color: '#b0b0b0',
                '&.Mui-focused': {
                  color: '#00ff88',
                },
              },
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: '1px solid rgba(0, 255, 136, 0.2)' }}>
          <Button 
            onClick={() => setOpenCreateDialog(false)}
            sx={{ 
              color: '#b0b0b0',
              '&:hover': { color: '#ffffff' }
            }}
          >
            取消
          </Button>
          <Button 
            onClick={handleCreatePaymentLink} 
            variant="contained" 
            disabled={creating}
            sx={{
              background: 'linear-gradient(45deg, #00ff88, #00ccff)',
              color: '#000',
              fontWeight: 'bold',
              '&:hover': {
                background: 'linear-gradient(45deg, #00cc6a, #0099cc)',
              },
              '&:disabled': {
                background: 'rgba(255, 255, 255, 0.1)',
                color: '#666666'
              }
            }}
          >
            {creating ? '创建中...' : '创建'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* SDK集成对话框 */}
      <Dialog 
        open={openSDKDialog} 
        onClose={() => setOpenSDKDialog(false)} 
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(26, 26, 46, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(138, 43, 226, 0.3)',
            borderRadius: 3,
            maxHeight: '90vh'
          }
        }}
      >
        <DialogTitle sx={{ 
          color: '#ffffff',
          borderBottom: '1px solid rgba(138, 43, 226, 0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: 2
        }}>
          <IntegrationIcon sx={{ color: '#8a2be2' }} />
          一行代码嵌入收款网关
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Typography variant="h6" sx={{ color: '#8a2be2', mb: 2, fontWeight: 'bold' }}>
            🚀 极简集成 - 只需一行代码！
          </Typography>
          
          <Typography variant="body2" sx={{ color: '#b0b0b0', mb: 3 }}>
            将以下代码复制到您的网站中，即可拥有完整的数字货币收款功能
          </Typography>

          {/* API密钥显示 */}
          <Paper sx={{ 
            p: 2, 
            mb: 3, 
            background: 'rgba(138, 43, 226, 0.1)',
            border: '1px solid rgba(138, 43, 226, 0.3)'
          }}>
            <Typography variant="body2" sx={{ color: '#8a2be2', fontWeight: 'bold', mb: 1 }}>
              您的API密钥:
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Typography 
                variant="body2" 
                sx={{ 
                  color: '#ffffff',
                  fontFamily: 'monospace',
                  fontSize: '0.9rem',
                  flex: 1,
                  background: 'rgba(0, 0, 0, 0.3)',
                  p: 1,
                  borderRadius: 1
                }}
              >
                {apiKey}
              </Typography>
              <Button
                size="small"
                startIcon={<CopyIcon />}
                onClick={() => copyToClipboard(apiKey)}
                sx={{ color: '#8a2be2' }}
              >
                复制
              </Button>
            </Box>
          </Paper>

          {/* 集成方式选项卡 */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ color: '#ffffff', mb: 2 }}>
              集成方式
            </Typography>
            
            {/* 方式1: 自动初始化 */}
            <Paper sx={{ 
              p: 3, 
              mb: 2, 
              background: 'rgba(0, 0, 0, 0.3)',
              border: '1px solid rgba(0, 255, 136, 0.2)'
            }}>
              <Typography variant="subtitle1" sx={{ color: '#00ff88', fontWeight: 'bold', mb: 2 }}>
                方式1: 自动初始化（推荐）
              </Typography>
              <Typography variant="body2" sx={{ color: '#b0b0b0', mb: 2 }}>
                将以下代码添加到您的网页 &lt;head&gt; 标签中：
              </Typography>
              <Box sx={{ 
                background: 'rgba(0, 0, 0, 0.5)',
                p: 2,
                borderRadius: 1,
                fontFamily: 'monospace',
                fontSize: '0.85rem',
                color: '#ffffff',
                mb: 2,
                overflow: 'auto'
              }}>
{`<script src="${window.location.origin}/sdk/one-line-embed.js" 
        data-api-key="${apiKey}"
        data-base-url="${window.location.origin}"></script>`}
              </Box>
              <Typography variant="body2" sx={{ color: '#b0b0b0', mb: 2 }}>
                然后在需要支付的地方添加按钮：
              </Typography>
              <Box sx={{ 
                background: 'rgba(0, 0, 0, 0.5)',
                p: 2,
                borderRadius: 1,
                fontFamily: 'monospace',
                fontSize: '0.85rem',
                color: '#ffffff',
                mb: 2
              }}>
{`<button onclick="CryptoPay.pay({
    amount: 299,
    orderId: 'order_123',
    title: 'VIP服务'
})">购买VIP - ¥299</button>`}
              </Box>
              <Button
                size="small"
                startIcon={<CopyIcon />}
                onClick={() => copyToClipboard(`<script src="${window.location.origin}/sdk/one-line-embed.js" data-api-key="${apiKey}" data-base-url="${window.location.origin}"></script>`)}
                sx={{ color: '#00ff88' }}
              >
                复制代码
              </Button>
            </Paper>

            {/* 方式2: 手动初始化 */}
            <Paper sx={{ 
              p: 3, 
              mb: 2, 
              background: 'rgba(0, 0, 0, 0.3)',
              border: '1px solid rgba(0, 204, 255, 0.2)'
            }}>
              <Typography variant="subtitle1" sx={{ color: '#00ccff', fontWeight: 'bold', mb: 2 }}>
                方式2: 手动初始化
              </Typography>
              <Box sx={{ 
                background: 'rgba(0, 0, 0, 0.5)',
                p: 2,
                borderRadius: 1,
                fontFamily: 'monospace',
                fontSize: '0.85rem',
                color: '#ffffff',
                mb: 2,
                overflow: 'auto'
              }}>
{`<script src="${window.location.origin}/sdk/one-line-embed.js"></script>
<script>
CryptoPay.init({
    apiKey: '${apiKey}',
    baseUrl: '${window.location.origin}'
});
</script>`}
              </Box>
              <Button
                size="small"
                startIcon={<CopyIcon />}
                onClick={() => copyToClipboard(`<script src="${window.location.origin}/sdk/one-line-embed.js"></script>\n<script>\nCryptoPay.init({\n    apiKey: '${apiKey}',\n    baseUrl: '${window.location.origin}'\n});\n</script>`)}
                sx={{ color: '#00ccff' }}
              >
                复制代码
              </Button>
            </Paper>

            {/* 方式3: 极简调用 */}
            <Paper sx={{ 
              p: 3, 
              background: 'rgba(0, 0, 0, 0.3)',
              border: '1px solid rgba(255, 193, 7, 0.2)'
            }}>
              <Typography variant="subtitle1" sx={{ color: '#ffc107', fontWeight: 'bold', mb: 2 }}>
                方式3: 极简调用
              </Typography>
              <Typography variant="body2" sx={{ color: '#b0b0b0', mb: 2 }}>
                一行代码完成所有配置和支付：
              </Typography>
              <Box sx={{ 
                background: 'rgba(0, 0, 0, 0.5)',
                p: 2,
                borderRadius: 1,
                fontFamily: 'monospace',
                fontSize: '0.85rem',
                color: '#ffffff',
                mb: 2
              }}>
{`<script>
CryptoPay.quickPay('${apiKey}', '${window.location.origin}', 299, 'order_123', 'VIP服务');
</script>`}
              </Box>
              <Button
                size="small"
                startIcon={<CopyIcon />}
                onClick={() => copyToClipboard(`<script>\nCryptoPay.quickPay('${apiKey}', '${window.location.origin}', 299, 'order_123', 'VIP服务');\n</script>`)}
                sx={{ color: '#ffc107' }}
              >
                复制代码
              </Button>
            </Paper>
          </Box>

          {/* 功能特点 */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ color: '#ffffff', mb: 2 }}>
              🌟 功能特点
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#00ff88', mr: 2 }} />
                  <Typography variant="body2" sx={{ color: '#b0b0b0' }}>
                    自动生成收款地址和二维码
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#00ff88', mr: 2 }} />
                  <Typography variant="body2" sx={{ color: '#b0b0b0' }}>
                    实时支付状态检测
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#00ff88', mr: 2 }} />
                  <Typography variant="body2" sx={{ color: '#b0b0b0' }}>
                    美观的支付界面
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#00ff88', mr: 2 }} />
                  <Typography variant="body2" sx={{ color: '#b0b0b0' }}>
                    自动Webhook回调通知
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>

          {/* 快速链接 */}
          <Box>
            <Typography variant="h6" sx={{ color: '#ffffff', mb: 2 }}>
              🔗 快速链接
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button
                size="small"
                startIcon={<PlayIcon />}
                onClick={() => {
                  setOpenSDKDialog(false);
                  setOpenDemoDialog(true);
                }}
                sx={{ color: '#ff4500' }}
              >
                查看演示
              </Button>
              <Button
                size="small"
                startIcon={<WebIcon />}
                onClick={() => window.open(`${window.location.origin}/sdk/examples/one-line-integration.html`, '_blank')}
                sx={{ color: '#00ccff' }}
              >
                在线演示
              </Button>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: '1px solid rgba(138, 43, 226, 0.2)' }}>
          <Button 
            onClick={() => setOpenSDKDialog(false)}
            sx={{ 
              color: '#b0b0b0',
              '&:hover': { color: '#ffffff' }
            }}
          >
            关闭
          </Button>
        </DialogActions>
      </Dialog>

      {/* SDK演示对话框 */}
      <Dialog 
        open={openDemoDialog} 
        onClose={() => setOpenDemoDialog(false)} 
        maxWidth="sm" 
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(26, 26, 46, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 69, 0, 0.3)',
            borderRadius: 3
          }
        }}
      >
        <DialogTitle sx={{ 
          color: '#ffffff',
          borderBottom: '1px solid rgba(255, 69, 0, 0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: 2
        }}>
          <PlayIcon sx={{ color: '#ff4500' }} />
          SDK功能演示
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Typography variant="body1" sx={{ color: '#b0b0b0', mb: 3 }}>
            体验一行代码集成的强大功能
          </Typography>

          {/* 演示服务套餐 */}
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Paper sx={{ 
                p: 3, 
                background: 'rgba(0, 0, 0, 0.3)',
                border: '1px solid rgba(0, 255, 136, 0.2)',
                borderRadius: 2
              }}>
                <Typography variant="h6" sx={{ color: '#00ff88', mb: 1 }}>
                  基础版服务
                </Typography>
                <Typography variant="h4" sx={{ color: '#ffffff', fontWeight: 'bold', mb: 2 }}>
                  ¥99
                </Typography>
                <Typography variant="body2" sx={{ color: '#b0b0b0', mb: 3 }}>
                  包含基础功能，适合个人用户
                </Typography>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={() => {
                    // 模拟支付调用
                    if (window.CryptoPay) {
                      window.CryptoPay.pay({
                        amount: 99,
                        orderId: `demo_${Date.now()}`,
                        title: '基础版服务',
                        description: '包含基础功能，适合个人用户'
                      });
                    } else {
                      alert('请先在您的网站中加载SDK');
                    }
                  }}
                  sx={{
                    background: 'linear-gradient(45deg, #00ff88, #00cc6a)',
                    color: '#000',
                    fontWeight: 'bold',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #00cc6a, #009955)'
                    }
                  }}
                >
                  立即购买
                </Button>
              </Paper>
            </Grid>
            
            <Grid item xs={12}>
              <Paper sx={{ 
                p: 3, 
                background: 'rgba(0, 0, 0, 0.3)',
                border: '1px solid rgba(0, 204, 255, 0.2)',
                borderRadius: 2
              }}>
                <Typography variant="h6" sx={{ color: '#00ccff', mb: 1 }}>
                  专业版服务
                </Typography>
                <Typography variant="h4" sx={{ color: '#ffffff', fontWeight: 'bold', mb: 2 }}>
                  ¥299
                </Typography>
                <Typography variant="body2" sx={{ color: '#b0b0b0', mb: 3 }}>
                  包含高级功能，适合企业用户
                </Typography>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={() => {
                    if (window.CryptoPay) {
                      window.CryptoPay.pay({
                        amount: 299,
                        orderId: `demo_${Date.now()}`,
                        title: '专业版服务',
                        description: '包含高级功能，适合企业用户'
                      });
                    } else {
                      alert('请先在您的网站中加载SDK');
                    }
                  }}
                  sx={{
                    background: 'linear-gradient(45deg, #00ccff, #0099cc)',
                    color: '#000',
                    fontWeight: 'bold',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #0099cc, #007799)'
                    }
                  }}
                >
                  立即购买
                </Button>
              </Paper>
            </Grid>
          </Grid>

          <Typography variant="body2" sx={{ color: '#666666', mt: 3, textAlign: 'center', fontStyle: 'italic' }}>
            💡 提示：点击按钮体验支付流程（测试模式）
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: '1px solid rgba(255, 69, 0, 0.2)' }}>
          <Button 
            onClick={() => setOpenDemoDialog(false)}
            sx={{ 
              color: '#b0b0b0',
              '&:hover': { color: '#ffffff' }
            }}
          >
            关闭
          </Button>
          <Button 
            onClick={() => window.open(`${window.location.origin}/sdk/examples/one-line-integration.html`, '_blank')}
            variant="contained"
            sx={{
              background: 'linear-gradient(45deg, #ff4500, #cc3300)',
              color: '#ffffff',
              fontWeight: 'bold',
              '&:hover': {
                background: 'linear-gradient(45deg, #cc3300, #992200)'
              }
            }}
          >
            打开完整演示
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DashboardPage;
