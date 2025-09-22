import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Button,
  Card,
  CardContent,
  CardActions,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  CheckCircle as CheckIcon,
  Code as CodeIcon,
  AdminPanelSettings as AdminIcon,
  Payment as PaymentIcon,
  Link as IntegrationIcon,
  Webhook as WebhookIcon,
  Security as SecurityIcon,
  Dashboard as DashboardIcon,
  Settings as SettingsIcon,
  PlayArrow as PlayIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const DemoPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [openFeatureDialog, setOpenFeatureDialog] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<any>(null);

  // 已实现的功能列表
  const implementedFeatures = [
    {
      id: 'user-dashboard',
      title: '用户仪表板',
      description: '完整的用户管理界面，包含支付链接创建、管理和统计',
      status: '已完成',
      category: '用户功能',
      icon: <DashboardIcon />,
      color: '#00ff88',
      route: '/dashboard',
      features: [
        '创建和管理支付链接',
        '一行代码集成展示',
        'SDK演示功能',
        '美观的现代化界面',
        '实时数据更新',
        '支付链接状态管理'
      ]
    },
    {
      id: 'sdk-integration',
      title: 'SDK一行集成',
      description: '革命性的一行代码集成方案，让数字货币支付变得像支付宝一样简单',
      status: '已完成',
      category: '核心功能',
      icon: <CodeIcon />,
      color: '#8a2be2',
      route: '/admin/sdk-integration',
      features: [
        '自动初始化集成',
        '手动初始化选项',
        '极简调用方式',
        '完整的JavaScript SDK',
        '美观的支付界面',
        '实时支付状态检测'
      ]
    },
    {
      id: 'admin-system',
      title: '管理员系统',
      description: '完整的后台管理系统，包含用户管理、订单管理、系统配置等',
      status: '已完成',
      category: '管理功能',
      icon: <AdminIcon />,
      color: '#ffc107',
      route: '/admin',
      features: [
        '用户管理和权限控制',
        '订单管理和统计',
        '代收中介管理',
        'Webhook配置',
        '系统设置管理',
        '实时数据监控'
      ]
    },
    {
      id: 'payment-system',
      title: '支付系统',
      description: '完整的数字货币支付处理系统，支持多种加密货币',
      status: '已完成',
      category: '支付功能',
      icon: <PaymentIcon />,
      color: '#00ccff',
      route: '/pay/demo',
      features: [
        'USDT支付处理',
        '自动生成收款地址',
        '二维码支付界面',
        '实时支付状态检测',
        '支付成功页面',
        '自动回调通知'
      ]
    },
    {
      id: 'webhook-system',
      title: 'Webhook通知',
      description: '自动化的支付通知系统，确保支付状态实时同步',
      status: '已完成',
      category: '集成功能',
      icon: <WebhookIcon />,
      color: '#ff4500',
      route: '/admin/webhook',
      features: [
        'Webhook URL配置',
        '支付状态自动通知',
        '签名验证机制',
        '重试机制',
        '通知日志记录',
        '测试工具'
      ]
    },
    {
      id: 'security-features',
      title: '安全功能',
      description: '企业级的安全保障，包含用户认证、权限控制、数据加密等',
      status: '已完成',
      category: '安全功能',
      icon: <SecurityIcon />,
      color: '#e91e63',
      route: '/settings/payment',
      features: [
        'JWT用户认证',
        '角色权限控制',
        '支付凭证管理',
        'API密钥管理',
        '数据加密传输',
        '安全日志记录'
      ]
    }
  ];

  const handleFeatureClick = (feature: any) => {
    setSelectedFeature(feature);
    setOpenFeatureDialog(true);
  };

  const handleNavigateToFeature = (route: string) => {
    setOpenFeatureDialog(false);
    navigate(route);
  };

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)',
      color: 'white',
      py: 4
    }}>
      <Container maxWidth="lg">
        {/* 头部介绍 */}
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="h2" sx={{ 
            color: '#ffffff',
            fontWeight: 'bold',
            mb: 2,
            background: 'linear-gradient(45deg, #00ff88, #00ccff, #8a2be2)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            🚀 支付系统功能演示
          </Typography>
          <Typography variant="h5" sx={{ color: '#b0b0b0', mb: 3 }}>
            完整的数字货币支付解决方案
          </Typography>
          
          <Alert severity="success" sx={{ 
            mb: 4,
            background: 'rgba(0, 255, 136, 0.1)',
            border: '1px solid rgba(0, 255, 136, 0.3)',
            color: '#00ff88',
            maxWidth: 600,
            mx: 'auto'
          }}>
            🎉 恭喜！所有核心功能已完成开发并可正常使用
          </Alert>
        </Box>

        {/* 功能统计 */}
        <Grid container spacing={3} sx={{ mb: 6 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ 
              p: 3, 
              textAlign: 'center',
              background: 'rgba(0, 255, 136, 0.1)',
              border: '1px solid rgba(0, 255, 136, 0.3)',
              borderRadius: 3
            }}>
              <Typography variant="h3" sx={{ color: '#00ff88', fontWeight: 'bold' }}>
                {implementedFeatures.length}
              </Typography>
              <Typography variant="body1" sx={{ color: '#b0b0b0' }}>
                核心功能模块
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ 
              p: 3, 
              textAlign: 'center',
              background: 'rgba(138, 43, 226, 0.1)',
              border: '1px solid rgba(138, 43, 226, 0.3)',
              borderRadius: 3
            }}>
              <Typography variant="h3" sx={{ color: '#8a2be2', fontWeight: 'bold' }}>
                100%
              </Typography>
              <Typography variant="body1" sx={{ color: '#b0b0b0' }}>
                功能完成度
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ 
              p: 3, 
              textAlign: 'center',
              background: 'rgba(0, 204, 255, 0.1)',
              border: '1px solid rgba(0, 204, 255, 0.3)',
              borderRadius: 3
            }}>
              <Typography variant="h3" sx={{ color: '#00ccff', fontWeight: 'bold' }}>
                1
              </Typography>
              <Typography variant="body1" sx={{ color: '#b0b0b0' }}>
                行代码集成
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper sx={{ 
              p: 3, 
              textAlign: 'center',
              background: 'rgba(255, 193, 7, 0.1)',
              border: '1px solid rgba(255, 193, 7, 0.3)',
              borderRadius: 3
            }}>
              <Typography variant="h3" sx={{ color: '#ffc107', fontWeight: 'bold' }}>
                ∞
              </Typography>
              <Typography variant="body1" sx={{ color: '#b0b0b0' }}>
                扩展可能
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* 功能列表 */}
        <Typography variant="h4" sx={{ 
          color: '#ffffff',
          fontWeight: 'bold',
          mb: 4,
          textAlign: 'center'
        }}>
          🌟 已实现功能
        </Typography>

        <Grid container spacing={3}>
          {implementedFeatures.map((feature) => (
            <Grid item xs={12} md={6} lg={4} key={feature.id}>
              <Card sx={{
                background: 'rgba(26, 26, 46, 0.8)',
                backdropFilter: 'blur(10px)',
                border: `1px solid ${feature.color}40`,
                borderRadius: 3,
                height: '100%',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  borderColor: `${feature.color}80`,
                  boxShadow: `0 20px 40px ${feature.color}30`
                }
              }}
              onClick={() => handleFeatureClick(feature)}
              >
                <CardContent sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box sx={{ 
                      color: feature.color,
                      mr: 2,
                      display: 'flex',
                      alignItems: 'center'
                    }}>
                      {feature.icon}
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" sx={{ color: '#ffffff', fontWeight: 'bold' }}>
                        {feature.title}
                      </Typography>
                      <Chip
                        label={feature.category}
                        size="small"
                        sx={{
                          background: `${feature.color}20`,
                          color: feature.color,
                          border: `1px solid ${feature.color}40`,
                          fontSize: '0.7rem'
                        }}
                      />
                    </Box>
                  </Box>

                  <Typography variant="body2" sx={{ 
                    color: '#b0b0b0',
                    mb: 2,
                    flex: 1
                  }}>
                    {feature.description}
                  </Typography>

                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Chip
                      icon={<CheckIcon />}
                      label={feature.status}
                      color="success"
                      size="small"
                      sx={{
                        background: 'linear-gradient(45deg, #00ff88, #00cc6a)',
                        color: '#000',
                        fontWeight: 'bold'
                      }}
                    />
                    <Button
                      size="small"
                      startIcon={<PlayIcon />}
                      sx={{ color: feature.color }}
                    >
                      查看详情
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* 快速开始 */}
        <Paper sx={{ 
          p: 4, 
          mt: 6, 
          background: 'linear-gradient(135deg, rgba(0, 255, 136, 0.1), rgba(138, 43, 226, 0.05))',
          border: '1px solid rgba(0, 255, 136, 0.3)',
          borderRadius: 3,
          textAlign: 'center'
        }}>
          <Typography variant="h5" sx={{ 
            color: '#ffffff',
            fontWeight: 'bold',
            mb: 2
          }}>
            🎯 快速开始
          </Typography>
          <Typography variant="body1" sx={{ color: '#b0b0b0', mb: 3 }}>
            选择一个功能开始体验完整的支付系统
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<DashboardIcon />}
              onClick={() => navigate('/dashboard')}
              sx={{
                background: 'linear-gradient(45deg, #00ff88, #00cc6a)',
                color: '#000',
                fontWeight: 'bold',
                px: 4,
                py: 1.5
              }}
            >
              用户仪表板
            </Button>
            
            <Button
              variant="contained"
              size="large"
              startIcon={<CodeIcon />}
              onClick={() => navigate('/admin/sdk-integration')}
              sx={{
                background: 'linear-gradient(45deg, #8a2be2, #6a1b9a)',
                color: '#ffffff',
                fontWeight: 'bold',
                px: 4,
                py: 1.5
              }}
            >
              SDK集成
            </Button>
            
            {isAdmin && (
              <Button
                variant="contained"
                size="large"
                startIcon={<AdminIcon />}
                onClick={() => navigate('/admin')}
                sx={{
                  background: 'linear-gradient(45deg, #ffc107, #f57c00)',
                  color: '#000',
                  fontWeight: 'bold',
                  px: 4,
                  py: 1.5
                }}
              >
                管理后台
              </Button>
            )}
          </Box>
        </Paper>
      </Container>

      {/* 功能详情对话框 */}
      <Dialog 
        open={openFeatureDialog} 
        onClose={() => setOpenFeatureDialog(false)} 
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(26, 26, 46, 0.95)',
            backdropFilter: 'blur(20px)',
            border: selectedFeature ? `1px solid ${selectedFeature.color}40` : '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: 3
          }
        }}
      >
        {selectedFeature && (
          <>
            <DialogTitle sx={{ 
              color: '#ffffff',
              borderBottom: selectedFeature ? `1px solid ${selectedFeature.color}40` : '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              alignItems: 'center',
              gap: 2
            }}>
              <Box sx={{ color: selectedFeature.color }}>
                {selectedFeature.icon}
              </Box>
              {selectedFeature.title}
            </DialogTitle>
            <DialogContent sx={{ pt: 3 }}>
              <Typography variant="body1" sx={{ color: '#b0b0b0', mb: 3 }}>
                {selectedFeature.description}
              </Typography>
              
              <Typography variant="h6" sx={{ color: '#ffffff', mb: 2 }}>
                🚀 包含功能：
              </Typography>
              
              <List>
                {selectedFeature.features.map((feature: string, index: number) => (
                  <ListItem key={index} sx={{ py: 0.5 }}>
                    <ListItemIcon>
                      <CheckIcon sx={{ color: selectedFeature.color, fontSize: 20 }} />
                    </ListItemIcon>
                    <ListItemText 
                      primary={feature}
                      sx={{ 
                        '& .MuiListItemText-primary': { 
                          color: '#b0b0b0',
                          fontSize: '0.9rem'
                        } 
                      }}
                    />
                  </ListItem>
                ))}
              </List>
            </DialogContent>
            <DialogActions sx={{ p: 3, borderTop: selectedFeature ? `1px solid ${selectedFeature.color}40` : '1px solid rgba(255, 255, 255, 0.1)' }}>
              <Button 
                onClick={() => setOpenFeatureDialog(false)}
                sx={{ color: '#b0b0b0' }}
              >
                关闭
              </Button>
              <Button 
                onClick={() => handleNavigateToFeature(selectedFeature.route)}
                variant="contained"
                startIcon={<PlayIcon />}
                sx={{
                  background: `linear-gradient(45deg, ${selectedFeature.color}, ${selectedFeature.color}cc)`,
                  color: selectedFeature.color === '#ffc107' ? '#000' : '#ffffff',
                  fontWeight: 'bold'
                }}
              >
                立即体验
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default DemoPage;

