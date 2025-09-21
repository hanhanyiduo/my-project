import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Alert,
  Snackbar,
  IconButton,
  Tooltip,
  Divider,
  TextField,
} from '@mui/material';
import { ContentCopy as CopyIcon, VpnKey as KeyIcon, Refresh as RefreshIcon } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';

const STORAGE_KEY_PREFIX = 'payment_credential_for_user_';

const generateToken = () => {
  const random = crypto.getRandomValues(new Uint8Array(16));
  const hex = Array.from(random)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `pay_${hex}`;
};

const PaymentCredentialPage: React.FC = () => {
  const { user } = useAuth();
  const [token, setToken] = useState<string | null>(null);
  const [message, setMessage] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const storageKey = useMemo(() => {
    const userId = user?.id ?? 'guest';
    return `${STORAGE_KEY_PREFIX}${userId}`;
  }, [user?.id]);

  useEffect(() => {
    const fetchToken = async () => {
      try {
        const resp = await api.get('/api/user/payment-credential');
        const t = resp.data?.token || '';
        if (t) {
          setToken(t);
        } else {
          setToken(null);
        }
      } catch (e: any) {
        setError(e.response?.data?.error || '获取凭证失败');
      }
    };
    fetchToken();
  }, []);

  const handleGenerate = async () => {
    try {
      const resp = await api.post('/api/user/payment-credential');
      const newToken: string = resp.data?.token;
      setToken(newToken);
      setMessage('生成成功');
      setSnackbarOpen(true);
      setError('');
    } catch (e: any) {
      setError(e.response?.data?.error || '生成或保存凭证失败');
    }
  };

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage('复制成功');
      setSnackbarOpen(true);
    } catch (e) {
      setMessage('复制失败');
      setSnackbarOpen(true);
    }
  };

  const embedCode = token
    ? `<script src="https://cdn.payment.com/sdk.js" data-token="${token}"></script>`
    : '';

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      py: 4,
    }}>
      <Container component="main" maxWidth="md">
        <Paper
          elevation={0}
          sx={{
            p: 4,
            background: 'rgba(26, 26, 46, 0.9)',
            border: '1px solid rgba(0, 255, 136, 0.3)',
            borderRadius: 3,
            backdropFilter: 'blur(20px)',
          }}
        >
          <Box display="flex" alignItems="center" mb={2}>
            <KeyIcon sx={{ mr: 1, color: '#00ff88' }} />
            <Typography variant="h5" sx={{ color: '#ffffff', fontWeight: 'bold' }}>
              收款配置
            </Typography>
          </Box>

          {error && (
            <Alert 
              severity="error"
              sx={{ mb: 2, background: 'rgba(255, 68, 68, 0.1)', border: '1px solid rgba(255, 68, 68, 0.3)', color: '#ff4444' }}
              onClose={() => setError('')}
            >
              {error}
            </Alert>
          )}

          {!token ? (
            <Box textAlign="center" sx={{ color: '#b0b0b0' }}>
              <Typography sx={{ mb: 2 }}>
                您还没有收款凭证，请点击下方按钮生成。
              </Typography>
              <Button
                variant="contained"
                onClick={handleGenerate}
                startIcon={<RefreshIcon />}
                sx={{
                  background: 'linear-gradient(45deg, #00ff88 30%, #00cc6a 90%)',
                  color: '#000',
                  fontWeight: 'bold',
                  px: 4,
                  py: 1.5,
                  borderRadius: 3,
                  textTransform: 'none',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #00cc6a 30%, #00ff88 90%)',
                    transform: 'translateY(-2px)'
                  }
                }}
              >
                生成收款凭证
              </Button>
            </Box>
          ) : (
            <>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Typography variant="subtitle1" sx={{ color: '#b0b0b0' }}>
                  当前凭证
                </Typography>
                <Tooltip title="重新生成将覆盖当前凭证">
                  <Button size="small" variant="outlined" onClick={async () => {
                    try {
                      const resp = await api.put('/api/user/payment-credential/regenerate');
                      const newToken: string = resp.data?.token;
                      setToken(newToken);
                      setMessage('已重新生成');
                      setSnackbarOpen(true);
                    } catch (e: any) {
                      setError(e.response?.data?.error || '重新生成失败');
                    }
                  }} startIcon={<RefreshIcon />} sx={{ borderColor: 'rgba(0, 255, 136, 0.5)', color: '#00ff88' }}>
                    重新生成
                  </Button>
                </Tooltip>
              </Box>

              <Paper sx={{ p: 2, mb: 3, background: 'rgba(0, 0, 0, 0.3)', border: '1px solid rgba(0, 255, 136, 0.2)' }}>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Typography sx={{ color: '#ffffff', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                    {token}
                  </Typography>
                  <IconButton onClick={() => copyText(token)} sx={{ color: '#00ff88' }}>
                    <CopyIcon />
                  </IconButton>
                </Box>
              </Paper>

              <Divider sx={{ mb: 2, borderColor: 'rgba(255,255,255,0.1)' }} />

              <Typography variant="subtitle1" sx={{ color: '#b0b0b0', mb: 1 }}>
                一行嵌入代码
              </Typography>
              <TextField
                fullWidth
                multiline
                minRows={2}
                value={embedCode}
                InputProps={{ readOnly: true }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: '#ffffff',
                    '& fieldset': { borderColor: 'rgba(0, 255, 136, 0.2)' },
                  },
                  mb: 1,
                }}
              />
              <Box textAlign="right">
                <Button size="small" variant="contained" startIcon={<CopyIcon />} onClick={() => copyText(embedCode)} sx={{ background: 'rgba(0, 255, 136, 0.9)', color: '#000', fontWeight: 'bold' }}>
                  复制嵌入代码
                </Button>
              </Box>
            </>
          )}
        </Paper>
      </Container>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={2000}
        onClose={() => setSnackbarOpen(false)}
        message={message}
      />
    </Box>
  );
};

export default PaymentCredentialPage;


