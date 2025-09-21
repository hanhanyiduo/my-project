import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  InputAdornment,
  IconButton,
  LinearProgress,
  FormControlLabel,
  Checkbox,
  CircularProgress,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const RegisterPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const { register, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // 用户修改任一关键字段时，清除顶部错误提示，避免干扰
    if (error) setError('');
  }, [name, email, password, confirmPassword, termsAgreed]);

  const evaluatePasswordStrength = (value: string) => {
    let score = 0;
    if (!value) return 0;
    // length
    if (value.length >= 6) score += 25;
    if (value.length >= 10) score += 15;
    // variety
    if (/[a-z]/.test(value)) score += 15;
    if (/[A-Z]/.test(value)) score += 15;
    if (/\d/.test(value)) score += 15;
    if (/[^A-Za-z0-9]/.test(value)) score += 15;
    return Math.min(score, 100);
  };

  const strengthLabel = (score: number) => {
    if (score >= 80) return '强';
    if (score >= 50) return '中';
    return '弱';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('密码长度至少6位');
      return;
    }

    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }

    if (!termsAgreed) {
      setError('请勾选并同意服务条款');
      return;
    }

    setLoading(true);

    try {
      // 注册后自动登录并跳转
      await register({ email, password, name: name.trim() || undefined });
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      py: 4
    }}>
      <Container component="main" maxWidth="sm">
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Paper
            elevation={0}
            sx={{
              padding: 4,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: '100%',
              background: 'rgba(26, 26, 46, 0.9)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(0, 255, 136, 0.3)',
              borderRadius: 3,
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)'
            }}
          >
            <Typography 
              component="h1" 
              variant="h5" 
              gutterBottom
              sx={{ 
                color: '#ffffff',
                fontWeight: 'bold',
                mb: 3
              }}
            >
              注册
            </Typography>

            {error && (
              <Alert 
                severity="error" 
                sx={{ 
                  width: '100%', 
                  mb: 3,
                  background: 'rgba(255, 68, 68, 0.1)',
                  border: '1px solid rgba(255, 68, 68, 0.3)',
                  color: '#ff4444'
                }}
              >
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>
              <TextField
                margin="normal"
                fullWidth
                id="name"
                label="用户名（可选）"
                name="name"
                autoComplete="nickname"
                value={name}
                onChange={(e) => setName(e.target.value)}
                helperText={'用于展示的名称，不填将默认使用邮箱前缀'}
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
                margin="normal"
                required
                fullWidth
                id="email"
                label="邮箱地址"
                name="email"
                autoComplete="email"
                autoFocus
                value={email}
                onChange={(e) => {
                  const value = e.target.value;
                  setEmail(value);
                  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                  setEmailError(value && !emailRegex.test(value) ? '邮箱格式不正确' : '');
                }}
                error={!!emailError}
                helperText={emailError || '用于登录和接收通知'}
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
                margin="normal"
                required
                fullWidth
                name="password"
                label="密码"
                type={showPassword ? 'text' : 'password'}
                id="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  const value = e.target.value;
                  setPassword(value);
                  setPasswordError(value && value.length < 6 ? '至少6位，建议包含大小写、数字和符号' : '');
                  setPasswordStrength(evaluatePasswordStrength(value));
                }}
                error={!!passwordError}
                helperText={passwordError || '建议使用大小写字母、数字和符号的组合'}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={showPassword ? '隐藏密码' : '显示密码'}
                        onClick={() => setShowPassword((v) => !v)}
                        edge="end"
                        size="small"
                      >
                        {showPassword ? <VisibilityOff sx={{ color: '#00ff88' }} /> : <Visibility sx={{ color: '#00ff88' }} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                inputProps={{ maxLength: 64 }}
                sx={{
                  mb: 1,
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
              <Box sx={{ mt: 1, mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="caption" sx={{ color: '#b0b0b0' }}>
                    密码强度：
                    <Box component="span" sx={{ color: passwordStrength >= 80 ? '#00ff88' : passwordStrength >= 50 ? '#ffcc00' : '#ff4444', fontWeight: 'bold', ml: 0.5 }}>
                      {strengthLabel(passwordStrength)}
                    </Box>
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#808080' }}>{password.length}/64</Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={passwordStrength}
                  sx={{
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: 'rgba(255,255,255,0.12)',
                    '& .MuiLinearProgress-bar': {
                      background: passwordStrength >= 80
                        ? 'linear-gradient(90deg, #00ff88, #00ccff)'
                        : passwordStrength >= 50
                          ? 'linear-gradient(90deg, #ffcc00, #ffaa00)'
                          : 'linear-gradient(90deg, #ff6666, #ff4444)'
                    }
                  }}
                />
              </Box>

              <TextField
                margin="normal"
                required
                fullWidth
                name="confirmPassword"
                label="确认密码"
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirmPassword"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                error={!!confirmPassword && confirmPassword !== password}
                helperText={confirmPassword && confirmPassword !== password ? '两次输入的密码不一致' : '请再次输入密码'}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={showConfirmPassword ? '隐藏密码' : '显示密码'}
                        onClick={() => setShowConfirmPassword((v) => !v)}
                        edge="end"
                        size="small"
                      >
                        {showConfirmPassword ? <VisibilityOff sx={{ color: '#00ff88' }} /> : <Visibility sx={{ color: '#00ff88' }} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                inputProps={{ maxLength: 64 }}
                sx={{
                  mb: 1,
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

              <FormControlLabel
                control={<Checkbox checked={termsAgreed} onChange={(e) => setTermsAgreed(e.target.checked)} sx={{ color: '#00ff88', '&.Mui-checked': { color: '#00ff88' } }} />}
                label={
                  <Typography variant="body2" sx={{ color: '#b0b0b0' }}>
                    我已阅读并同意<span style={{ color: '#00ff88' }}>服务条款</span>
                  </Typography>
                }
                sx={{ alignSelf: 'flex-start', mt: 1, mb: 1.5 }}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ 
                  mt: 3, 
                  mb: 3,
                  background: 'linear-gradient(45deg, #00ff88, #00ccff)',
                  color: '#000',
                  fontWeight: 'bold',
                  py: 1.5,
                  borderRadius: 2,
                  textTransform: 'none',
                  fontSize: '1.1rem',
                  boxShadow: '0 8px 32px rgba(0, 255, 136, 0.3)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #00cc6a, #0099cc)',
                    boxShadow: '0 12px 40px rgba(0, 255, 136, 0.4)',
                    transform: 'translateY(-2px)'
                  },
                  '&:disabled': {
                    background: 'rgba(255, 255, 255, 0.1)',
                    color: '#666666',
                    transform: 'none'
                  }
                }}
                disabled={
                  loading || !!emailError || password.length < 6 || !email ||
                  confirmPassword !== password || !termsAgreed
                }
              >
                {loading ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CircularProgress size={20} sx={{ color: '#000', mr: 1 }} />
                    注册中...
                  </Box>
                ) : (
                  '注册'
                )}
              </Button>
              <Box textAlign="center">
                <Link 
                  component={RouterLink} 
                  to="/login" 
                  variant="body2"
                  sx={{ 
                    color: '#00ff88',
                    textDecoration: 'none',
                    '&:hover': {
                      color: '#00ccff',
                      textDecoration: 'underline'
                    }
                  }}
                >
                  已有账号？立即登录
                </Link>
              </Box>
            </Box>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
};

export default RegisterPage;
