import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Divider,
  Card,
  CardContent,
  Grid,
  Chip,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material';
import {
  Settings as SettingsIcon,
  Send as SendIcon,
  Refresh as RefreshIcon,
  History as HistoryIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import AdminNavigation from '../components/AdminNavigation';
import { api } from '../services/api';

interface WebhookConfig {
  webhook_url: string | null;
  updated_at: string;
}

interface WebhookLog {
  id: string;
  trade_id: string;
  webhook_url: string;
  request_data: any;
  response_status?: number;
  response_data?: any;
  error?: string;
  created_at: string;
}

const WebhookConfigPage: React.FC = () => {
  const [config, setConfig] = useState<WebhookConfig | null>(null);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [logs, setLogs] = useState<WebhookLog[]>([]);
  const [logsDialogOpen, setLogsDialogOpen] = useState(false);
  const [loadingLogs, setLoadingLogs] = useState(false);

  useEffect(() => {
    fetchWebhookConfig();
  }, []);

  const fetchWebhookConfig = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/webhook/config');
      setConfig(response.data);
      setWebhookUrl(response.data.webhook_url || '');
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.error || '获取Webhook配置失败');
    } finally {
      setLoading(false);
    }
  };

  const saveWebhookConfig = async () => {
    if (!webhookUrl.trim()) {
      setError('请输入Webhook URL');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      await api.post('/api/webhook/config', {
        webhook_url: webhookUrl.trim()
      });

      setSuccess('Webhook配置保存成功！');
      await fetchWebhookConfig();
    } catch (err: any) {
      setError(err.response?.data?.error || '保存Webhook配置失败');
    } finally {
      setSaving(false);
    }
  };

  const testWebhook = async () => {
    if (!config?.webhook_url) {
      setError('请先配置并保存Webhook URL');
      return;
    }

    try {
      setTesting(true);
      setError(null);
      setSuccess(null);

      const response = await api.post('/api/webhook/test');
      setSuccess(`测试Webhook发送成功！测试交易ID: ${response.data.test_data.trade_id}`);
    } catch (err: any) {
      setError(err.response?.data?.error || '测试Webhook失败');
    } finally {
      setTesting(false);
    }
  };

  const fetchWebhookLogs = async () => {
    try {
      setLoadingLogs(true);
      const response = await api.get('/api/webhook/logs?limit=20');
      setLogs(response.data.logs);
    } catch (err: any) {
      console.error('获取Webhook日志失败:', err);
    } finally {
      setLoadingLogs(false);
    }
  };

  const openLogsDialog = () => {
    setLogsDialogOpen(true);
    fetchWebhookLogs();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN');
  };

  const getStatusChip = (log: WebhookLog) => {
    if (log.error) {
      return <Chip label="失败" color="error" size="small" icon={<ErrorIcon />} />;
    }
    if (log.response_status === 200) {
      return <Chip label="成功" color="success" size="small" icon={<SuccessIcon />} />;
    }
    return <Chip label="未知" color="default" size="small" icon={<InfoIcon />} />;
  };

  if (loading) {
    return (
      <>
        <AdminNavigation />
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
            <CircularProgress />
          </Box>
        </Container>
      </>
    );
  }

  return (
    <>
      <AdminNavigation />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        {/* 页面标题 */}
        <Box display="flex" alignItems="center" mb={4}>
          <SettingsIcon sx={{ mr: 2, fontSize: 32, color: 'primary.main' }} />
          <Typography variant="h4" component="h1" fontWeight="bold">
            Webhook配置
          </Typography>
        </Box>

        {/* 错误提示 */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* 成功提示 */}
        {success && (
          <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess(null)}>
            {success}
          </Alert>
        )}

        {/* Webhook配置表单 */}
        <Paper sx={{ p: 3, mb: 4 }}>
          <Typography variant="h6" component="h2" gutterBottom sx={{ fontWeight: 'bold' }}>
            Webhook URL 配置
          </Typography>
          <Divider sx={{ mb: 3 }} />
          
          <Box sx={{ mb: 3 }}>
            <TextField
              fullWidth
              label="Webhook URL"
              placeholder="https://your-domain.com/webhook/payment"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              helperText="当支付成功时，系统会向此URL发送POST请求"
              variant="outlined"
            />
          </Box>

          <Box display="flex" gap={2} alignItems="center">
            <Button
              variant="contained"
              onClick={saveWebhookConfig}
              disabled={saving}
              startIcon={saving ? <CircularProgress size={20} /> : <SettingsIcon />}
            >
              {saving ? '保存中...' : '保存配置'}
            </Button>

            <Button
              variant="outlined"
              onClick={testWebhook}
              disabled={testing || !config?.webhook_url}
              startIcon={testing ? <CircularProgress size={20} /> : <SendIcon />}
            >
              {testing ? '发送中...' : '测试Webhook'}
            </Button>

            <Button
              variant="text"
              onClick={openLogsDialog}
              startIcon={<HistoryIcon />}
            >
              查看日志
            </Button>

            <Tooltip title="刷新配置">
              <IconButton onClick={fetchWebhookConfig}>
                <RefreshIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Paper>

        {/* 当前配置状态 */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  当前配置状态
                </Typography>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="textSecondary">
                    Webhook URL:
                  </Typography>
                  <Typography variant="body1" sx={{ wordBreak: 'break-all' }}>
                    {config?.webhook_url || '未配置'}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="textSecondary">
                    最后更新:
                  </Typography>
                  <Typography variant="body1">
                    {config?.updated_at ? formatDate(config.updated_at) : '未知'}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Webhook说明
                </Typography>
                <Typography variant="body2" paragraph>
                  当用户完成支付后，系统会自动向您配置的Webhook URL发送POST请求，包含以下信息：
                </Typography>
                <Box component="ul" sx={{ pl: 2, mb: 0 }}>
                  <Typography component="li" variant="body2">trade_id: 交易ID</Typography>
                  <Typography component="li" variant="body2">order_id: 订单ID</Typography>
                  <Typography component="li" variant="body2">amount: 支付金额</Typography>
                  <Typography component="li" variant="body2">status: 支付状态</Typography>
                  <Typography component="li" variant="body2">transaction_hash: 区块链交易哈希</Typography>
                  <Typography component="li" variant="body2">timestamp: 时间戳</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Webhook日志对话框 */}
        <Dialog 
          open={logsDialogOpen} 
          onClose={() => setLogsDialogOpen(false)}
          maxWidth="md" 
          fullWidth
        >
          <DialogTitle>
            Webhook发送日志
            <IconButton
              onClick={fetchWebhookLogs}
              sx={{ float: 'right' }}
              disabled={loadingLogs}
            >
              <RefreshIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            {loadingLogs ? (
              <Box display="flex" justifyContent="center" p={3}>
                <CircularProgress />
              </Box>
            ) : logs.length === 0 ? (
              <Typography variant="body1" color="textSecondary" align="center" sx={{ py: 3 }}>
                暂无Webhook日志
              </Typography>
            ) : (
              <List>
                {logs.map((log) => (
                  <ListItem key={log.id} divider>
                    <ListItemText
                      primary={
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography variant="body1">
                            {log.trade_id}
                          </Typography>
                          {getStatusChip(log)}
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="textSecondary">
                            URL: {log.webhook_url}
                          </Typography>
                          <Typography variant="body2" color="textSecondary">
                            时间: {formatDate(log.created_at)}
                          </Typography>
                          {log.error && (
                            <Typography variant="body2" color="error">
                              错误: {log.error}
                            </Typography>
                          )}
                        </Box>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setLogsDialogOpen(false)}>
              关闭
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </>
  );
};

export default WebhookConfigPage;

