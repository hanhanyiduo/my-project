import React, { useState } from 'react';
import { api } from '../services/api';

const DebugRegister: React.FC = () => {
  const [email, setEmail] = useState('debugtest@example.com');
  const [password, setPassword] = useState('testpass123');
  const [name, setName] = useState('debuguser');
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const testDirectAPI = async () => {
    setLoading(true);
    setResult('测试中...');
    
    try {
      const registerData = {
        username: name || email.split('@')[0],
        email: email,
        password: password
      };
      
      console.log('发送数据:', registerData);
      console.log('API BaseURL:', api.defaults.baseURL);
      console.log('请求URL:', `${api.defaults.baseURL}/api/auth/register`);
      
      // 先测试健康检查
      try {
        const healthResponse = await api.get('/api/health');
        console.log('健康检查成功:', healthResponse.data);
      } catch (healthError) {
        console.error('健康检查失败:', healthError);
      }
      
      const response = await api.post('/api/auth/register', registerData);
      
      setResult(`✅ 成功!\n状态: ${response.status}\n响应: ${JSON.stringify(response.data, null, 2)}`);
    } catch (error: any) {
      console.error('详细错误:', error);
      
      let errorMessage = `❌ 失败!\n`;
      errorMessage += `错误类型: ${error.name}\n`;
      errorMessage += `错误信息: ${error.message}\n`;
      errorMessage += `API BaseURL: ${api.defaults.baseURL}\n`;
      
      if (error.response) {
        errorMessage += `状态码: ${error.response.status}\n`;
        errorMessage += `状态文本: ${error.response.statusText}\n`;
        errorMessage += `响应头: ${JSON.stringify(error.response.headers, null, 2)}\n`;
        errorMessage += `响应数据: ${JSON.stringify(error.response.data, null, 2)}\n`;
        errorMessage += `请求URL: ${error.config?.url}\n`;
        errorMessage += `请求方法: ${error.config?.method}\n`;
        errorMessage += `请求数据: ${JSON.stringify(error.config?.data, null, 2)}\n`;
      } else if (error.request) {
        errorMessage += `请求失败 - 没有响应\n`;
        errorMessage += `请求状态: ${error.request.readyState}\n`;
        errorMessage += `请求状态文本: ${error.request.statusText}\n`;
      }
      
      setResult(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const testFetch = async () => {
    setLoading(true);
    setResult('使用Fetch测试中...');
    
    try {
      const registerData = {
        username: name || email.split('@')[0],
        email: email,
        password: password
      };
      
      const response = await fetch('https://payment-link-mvp.vercel.app/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registerData)
      });
      
      const responseText = await response.text();
      
      if (response.ok) {
        setResult(`✅ Fetch成功!\n状态: ${response.status}\n响应: ${responseText}`);
      } else {
        setResult(`❌ Fetch失败!\n状态: ${response.status}\n状态文本: ${response.statusText}\n响应: ${responseText}`);
      }
    } catch (error: any) {
      setResult(`❌ Fetch错误!\n错误: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>🐛 注册功能调试</h1>
      
      <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#e9ecef', borderRadius: '5px' }}>
        <h3>🔧 API 配置信息</h3>
        <p><strong>API Base URL:</strong> {api.defaults.baseURL || '未设置'}</p>
        <p><strong>当前域名:</strong> {window.location.origin}</p>
        <p><strong>环境:</strong> {process.env.NODE_ENV}</p>
        <p><strong>REACT_APP_API_URL:</strong> {process.env.REACT_APP_API_URL || '未设置'}</p>
      </div>
      
      <div style={{ marginBottom: '20px' }}>
        <div style={{ marginBottom: '10px' }}>
          <label>邮箱:</label>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)}
            style={{ marginLeft: '10px', padding: '5px', width: '200px' }}
          />
        </div>
        
        <div style={{ marginBottom: '10px' }}>
          <label>用户名:</label>
          <input 
            type="text" 
            value={name} 
            onChange={(e) => setName(e.target.value)}
            style={{ marginLeft: '10px', padding: '5px', width: '200px' }}
          />
        </div>
        
        <div style={{ marginBottom: '10px' }}>
          <label>密码:</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)}
            style={{ marginLeft: '10px', padding: '5px', width: '200px' }}
          />
        </div>
      </div>
      
      <div style={{ marginBottom: '20px' }}>
        <button 
          onClick={testDirectAPI} 
          disabled={loading}
          style={{ 
            padding: '10px 20px', 
            marginRight: '10px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '5px'
          }}
        >
          {loading ? '测试中...' : '测试 Axios API'}
        </button>
        
        <button 
          onClick={testFetch} 
          disabled={loading}
          style={{ 
            padding: '10px 20px',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '5px'
          }}
        >
          {loading ? '测试中...' : '测试 Fetch API'}
        </button>
      </div>
      
      <div style={{ 
        backgroundColor: '#f8f9fa', 
        padding: '15px', 
        borderRadius: '5px',
        border: '1px solid #dee2e6',
        fontFamily: 'monospace',
        whiteSpace: 'pre-wrap',
        maxHeight: '500px',
        overflow: 'auto'
      }}>
        {result || '点击测试按钮开始调试...'}
      </div>
    </div>
  );
};

export default DebugRegister;
