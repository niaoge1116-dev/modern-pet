import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, User, ArrowRight } from 'lucide-react';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple mock authentication
    if (username === 'admin' && password === '123456') {
      localStorage.setItem('admin_token', 'mock_token_123');
      navigate('/admin');
    } else {
      setError('账号或密码错误 (提示: admin / 123456)');
    }
  };

  return (
    <div className="min-h-screen bg-surface-container flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden animate-scale-up">
        <div className="bg-primary/10 p-8 flex flex-col items-center justify-center border-b border-primary/20">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30 mb-4">
            <ShieldCheck size={32} className="text-on-primary" />
          </div>
          <h1 className="font-headline-md text-2xl font-extrabold text-on-surface">后台管理系统</h1>
          <p className="text-on-surface-variant text-sm mt-1">Modern Pet Admin Dashboard</p>
        </div>
        
        <form onSubmit={handleLogin} className="p-8 flex flex-col gap-5">
          {error && (
            <div className="bg-error/10 text-error p-3 rounded-xl text-sm font-bold border border-error/20 text-center animate-shake">
              {error}
            </div>
          )}
          
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-on-surface-variant ml-1">管理员账号</label>
            <div className="relative">
              <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50" />
              <input 
                type="text" 
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="请输入账号" 
                className="w-full bg-surface-container-lowest border border-surface-variant/30 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                required
              />
            </div>
          </div>
          
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-on-surface-variant ml-1">密码</label>
            <div className="relative">
              <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50" />
              <input 
                type="password" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="请输入密码" 
                className="w-full bg-surface-container-lowest border border-surface-variant/30 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                required
              />
            </div>
          </div>
          
          <button 
            type="submit" 
            className="mt-4 w-full bg-primary text-on-primary py-3.5 rounded-xl font-bold text-sm shadow-md shadow-primary/20 hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2 group"
          >
            安全登录
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
          
          <button 
            type="button"
            onClick={() => navigate('/')}
            className="text-xs text-on-surface-variant hover:text-primary transition-colors text-center mt-2 font-medium"
          >
            &larr; 返回商城首页
          </button>
        </form>
      </div>
    </div>
  );
}
