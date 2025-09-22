import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Chip,
  Alert,
  Paper,
  Divider,
  Tabs,
  Tab,
  IconButton,
  Tooltip,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  Code as CodeIcon,
  ContentCopy as CopyIcon,
  Launch as LaunchIcon,
  ExpandMore as ExpandMoreIcon,
  CheckCircle as CheckIcon,
  Code as IntegrationIcon,
  Webhook as WebhookIcon,
  Description as DocsIcon,
  PlayArrow as PlayIcon,
} from '@mui/icons-material';
import AdminNavigation from '../components/AdminNavigation';
import { api } from '../services/api';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { tomorrow } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`integration-tabpanel-${index}`}
      aria-labelledby={`integration-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

interface IntegrationData {
  user_id: number;
  api_key_prefix: string;
  base_url: string;
  integration: {
    one_line_auto: {
      title: string;
      description: string;
      code: string;
      html_example: string;
    };
    manual_init: {
      title: string;
      description: string;
      code: string;
      javascript_example: string;
    };
    quick_pay: {
      title: string;
      description: string;
      code: string;
      usage_example: string;
    };
    react_example: {
      title: string;
      description: string;
      code: string;
    };
    nodejs_webhook: {
      title: string;
      description: string;
      code: string;
    };
  };
  sdk_info: {
    version: string;
    cdn_url: string;
    docs_url: string;
    examples: string;
    support_url: string;
  };
}

const SDKIntegrationPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [integrationData, setIntegrationData] = useState<IntegrationData | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    fetchIntegrationData();
  }, []);

  const fetchIntegrationData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/sdk/integration-code');
      setIntegrationData(response.data.data);
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.error || '获取集成代码失败');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const copyToClipboard = async (code: string, type: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(type);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  const CodeBlock = ({ 
    code, 
    language = 'html',
    title,
    copyKey 
  }: { 
    code: string; 
    language?: string;
    title?: string;
    copyKey: string;
  }) => (
    <Paper sx={{ position: 'relative', mb: 2 }}>
      {title && (
        <Box sx={{ p: 2, pb: 0 }}>
          <Typography variant="subtitle2" color="textSecondary">
            {title}
          </Typography>
        </Box>
      )}
      <Box sx={{ position: 'relative' }}>
        <SyntaxHighlighter
          language={language}
          style={tomorrow}
          customStyle={{
            margin: 0,
            borderRadius: '0 0 8px 8px',
            fontSize: '13px',
            lineHeight: '1.5',
          }}
        >
          {code}
        </SyntaxHighlighter>
        <Tooltip title={copiedCode === copyKey ? '已复制!' : '复制代码'}>
          <IconButton
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              backgroundColor: 'rgba(255,255,255,0.1)',
              color: 'white',
              '&:hover': {
                backgroundColor: 'rgba(255,255,255,0.2)',
              },
            }}
            onClick={() => copyToClipboard(code, copyKey)}
          >
            {copiedCode === copyKey ? <CheckIcon /> : <CopyIcon />}
          </IconButton>
        </Tooltip>
      </Box>
    </Paper>
  );

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button variant="contained" onClick={fetchIntegrationData}>
          重试
        </Button>
      </Container>
    );
  }

  if (!integrationData) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Alert severity="info">
          请先创建API密钥才能使用SDK集成功能
        </Alert>
      </Container>
    );
  }

  return (
    <>
      <AdminNavigation />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        {/* 页面标题 */}
        <Box display="flex" alignItems="center" mb={4}>
          <IntegrationIcon sx={{ mr: 2, fontSize: 32, color: 'primary.main' }} />
          <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
              一行代码集成收款网关
            </Typography>
            <Typography variant="subtitle1" color="textSecondary" sx={{ mt: 1 }}>
              只需一行代码，即可为您的服务添加数字货币支付功能
            </Typography>
          </Box>
        </Box>

        {/* SDK信息卡片 */}
        <Grid container spacing={3} mb={4}>
          <Grid item xs={12} md={4}>
            <Card sx={{ height: '100%', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  🚀 SDK版本
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
                  v{integrationData.sdk_info.version}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  最新稳定版本
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom color="primary">
                  🔑 API密钥
                </Typography>
                <Typography variant="h5" sx={{ fontFamily: 'monospace', mb: 1 }}>
                  {integrationData.api_key_prefix}...
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  用于SDK认证
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom color="primary">
                  🌐 网关地址
                </Typography>
                <Typography variant="body1" sx={{ mb: 1, wordBreak: 'break-all' }}>
                  {integrationData.base_url}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  支付网关基础URL
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* 快速链接 */}
        <Paper sx={{ p: 3, mb: 4 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
            📚 快速链接
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <Button
                variant="outlined"
                startIcon={<LaunchIcon />}
                fullWidth
                href={integrationData.sdk_info.examples}
                target="_blank"
              >
                在线演示
              </Button>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button
                variant="outlined"
                startIcon={<DocsIcon />}
                fullWidth
                href={integrationData.sdk_info.docs_url}
                target="_blank"
              >
                完整文档
              </Button>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button
                variant="outlined"
                startIcon={<CodeIcon />}
                fullWidth
                href={integrationData.sdk_info.cdn_url}
                target="_blank"
              >
                SDK下载
              </Button>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button
                variant="outlined"
                startIcon={<WebhookIcon />}
                fullWidth
                href={integrationData.sdk_info.support_url}
                target="_blank"
              >
                技术支持
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* 集成代码选项卡 */}
        <Paper sx={{ mb: 4 }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={tabValue} onChange={handleTabChange} aria-label="集成方式选项卡">
              <Tab label="一行代码自动初始化" />
              <Tab label="手动初始化" />
              <Tab label="极简调用" />
              <Tab label="React示例" />
              <Tab label="Webhook处理" />
            </Tabs>
          </Box>

          <TabPanel value={tabValue} index={0}>
            <Typography variant="h6" gutterBottom>
              {integrationData.integration.one_line_auto.title}
            </Typography>
            <Typography variant="body2" color="textSecondary" paragraph>
              {integrationData.integration.one_line_auto.description}
            </Typography>
            
            <Alert severity="success" sx={{ mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                ✨ 推荐使用方式
              </Typography>
              这是最简单的集成方式，只需要一行代码就能完成SDK的引入和初始化。
            </Alert>

            <Typography variant="subtitle1" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
              基础引入代码：
            </Typography>
            <CodeBlock
              code={integrationData.integration.one_line_auto.code}
              language="html"
              copyKey="one-line-auto"
            />

            <Typography variant="subtitle1" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
              完整HTML示例：
            </Typography>
            <CodeBlock
              code={integrationData.integration.one_line_auto.html_example}
              language="html"
              copyKey="one-line-html"
            />
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            <Typography variant="h6" gutterBottom>
              {integrationData.integration.manual_init.title}
            </Typography>
            <Typography variant="body2" color="textSecondary" paragraph>
              {integrationData.integration.manual_init.description}
            </Typography>

            <Typography variant="subtitle1" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
              基础初始化代码：
            </Typography>
            <CodeBlock
              code={integrationData.integration.manual_init.code}
              language="html"
              copyKey="manual-init"
            />

            <Typography variant="subtitle1" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
              完整JavaScript示例：
            </Typography>
            <CodeBlock
              code={integrationData.integration.manual_init.javascript_example}
              language="javascript"
              copyKey="manual-js"
            />
          </TabPanel>

          <TabPanel value={tabValue} index={2}>
            <Typography variant="h6" gutterBottom>
              {integrationData.integration.quick_pay.title}
            </Typography>
            <Typography variant="body2" color="textSecondary" paragraph>
              {integrationData.integration.quick_pay.description}
            </Typography>

            <Alert severity="info" sx={{ mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                ⚡ 极速集成
              </Typography>
              适合快速测试和简单场景，一行代码即可完成支付调用。
            </Alert>

            <Typography variant="subtitle1" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
              一行调用代码：
            </Typography>
            <CodeBlock
              code={integrationData.integration.quick_pay.code}
              language="javascript"
              copyKey="quick-pay"
            />

            <Typography variant="subtitle1" gutterBottom sx={{ mt: 3, fontWeight: 'bold' }}>
              使用示例：
            </Typography>
            <CodeBlock
              code={integrationData.integration.quick_pay.usage_example}
              language="javascript"
              copyKey="quick-usage"
            />
          </TabPanel>

          <TabPanel value={tabValue} index={3}>
            <Typography variant="h6" gutterBottom>
              {integrationData.integration.react_example.title}
            </Typography>
            <Typography variant="body2" color="textSecondary" paragraph>
              {integrationData.integration.react_example.description}
            </Typography>

            <Alert severity="warning" sx={{ mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                📦 React集成注意事项
              </Typography>
              在React应用中需要动态加载SDK，避免服务端渲染问题。
            </Alert>

            <CodeBlock
              code={integrationData.integration.react_example.code}
              language="jsx"
              copyKey="react-example"
            />
          </TabPanel>

          <TabPanel value={tabValue} index={4}>
            <Typography variant="h6" gutterBottom>
              {integrationData.integration.nodejs_webhook.title}
            </Typography>
            <Typography variant="body2" color="textSecondary" paragraph>
              {integrationData.integration.nodejs_webhook.description}
            </Typography>

            <Alert severity="error" sx={{ mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                🔒 安全提醒
              </Typography>
              请务必验证回调签名，确保回调请求的真实性和安全性。
            </Alert>

            <CodeBlock
              code={integrationData.integration.nodejs_webhook.code}
              language="javascript"
              copyKey="nodejs-webhook"
            />

            <Box sx={{ mt: 3 }}>
              <Button
                variant="contained"
                startIcon={<WebhookIcon />}
                href="/admin/webhook"
                sx={{ mr: 2 }}
              >
                配置Webhook
              </Button>
              <Button
                variant="outlined"
                startIcon={<PlayIcon />}
                onClick={() => {/* 测试回调功能 */}}
              >
                测试回调
              </Button>
            </Box>
          </TabPanel>
        </Paper>

        {/* 常见问题 */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
            ❓ 常见问题
          </Typography>
          
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>如何获取API密钥？</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="textSecondary">
                在管理后台的"API密钥管理"页面可以创建和管理API密钥。每个API密钥都有独立的权限和使用统计。
              </Typography>
            </AccordionDetails>
          </Accordion>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>支持哪些支付方式？</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="textSecondary">
                目前支持USDT (TRC20) 网络支付，后续会支持更多数字货币和网络。
              </Typography>
            </AccordionDetails>
          </Accordion>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>如何处理支付成功后的业务逻辑？</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="textSecondary">
                可以通过两种方式：1) SDK的onSuccess回调函数处理前端逻辑；2) 配置Webhook接收服务端回调通知。
              </Typography>
            </AccordionDetails>
          </Accordion>

          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>SDK是否支持自定义样式？</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="textSecondary">
                支持多种主题（modern、dark、light），也可以通过CSS覆盖的方式自定义样式。
              </Typography>
            </AccordionDetails>
          </Accordion>
        </Paper>
      </Container>
    </>
  );
};

export default SDKIntegrationPage;
