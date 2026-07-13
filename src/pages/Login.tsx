import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Smartphone, User, ArrowRight, Loader2, PawPrint } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (!phone) {
      setError('请输入手机号');
      return;
    }
    if (!isLogin && !name) {
      setError('请输入姓名');
      return;
    }

    setLoading(true);
    try {
      const endpoint = isLogin ? '/api/login' : '/api/register';
      const payload = isLogin ? { phone } : { phone, name };
      
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || '请求失败');
      }
      
      // Save token (user_id) to localStorage
      localStorage.setItem('user_id', data.user_id);
      
      // Redirect to profile
      navigate('/profile');
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6f8] flex flex-col justify-center items-center px-4 relative overflow-hidden">
      
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[60px] pointer-events-none" />

      {/* Main Card */}
      <div className="w-full max-w-md bg-white rounded-[32px] shadow-2xl overflow-hidden relative z-10 animate-fade-in border border-surface-variant/20">
        
        {/* Header Section */}
        <div className="bg-gradient-to-br from-primary/10 to-transparent p-8 pb-6 flex flex-col items-center border-b border-surface-variant/20">
          <div className="w-16 h-16 bg-primary text-white rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30 mb-4 transform -rotate-3 hover:rotate-0 transition-transform">
            <PawPrint size={32} />
          </div>
          <h2 className="text-2xl font-extrabold text-gray-800 tracking-tight">
            欢迎来到宠物家园
          </h2>
          <p className="text-sm text-gray-500 font-medium mt-2">
            {isLogin ? '登录以继续您的探索之旅' : '注册成为会员，解锁专属特权'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-gray-100">
          <button 
            type="button"
            onClick={() => { setIsLogin(true); setError(null); }}
            className={`flex-1 py-4 text-sm font-bold transition-colors relative ${isLogin ? 'text-primary' : 'text-gray-400 hover:text-gray-600'}`}
          >
            快速登录
            {isLogin && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-primary rounded-t-full" />}
          </button>
          <button 
            type="button"
            onClick={() => { setIsLogin(false); setError(null); }}
            className={`flex-1 py-4 text-sm font-bold transition-colors relative ${!isLogin ? 'text-primary' : 'text-gray-400 hover:text-gray-600'}`}
          >
            新会员注册
            {!isLogin && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-primary rounded-t-full" />}
          </button>
        </div>

        {/* Form Section */}
        <div className="p-8">
          {error && (
            <div className="mb-6 p-3 bg-error/10 border border-error/20 rounded-xl text-error text-xs font-bold flex items-center gap-2 animate-fade-in">
              <Shield size={14} /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            
            {/* Phone Input */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gray-500 ml-1 uppercase tracking-wider">手机号码</label>
              <div className="relative flex items-center">
                <div className="absolute left-4 text-gray-400">
                  <Smartphone size={18} />
                </div>
                <input 
                  type="tel" 
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="请输入手机号"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3.5 pl-11 pr-4 text-sm font-medium focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-gray-700"
                />
              </div>
            </div>

            {/* Name Input (Register Only) */}
            {!isLogin && (
              <div className="flex flex-col gap-1.5 animate-slide-up">
                <label className="text-xs font-bold text-gray-500 ml-1 uppercase tracking-wider">您的称呼</label>
                <div className="relative flex items-center">
                  <div className="absolute left-4 text-gray-400">
                    <User size={18} />
                  </div>
                  <input 
                    type="text" 
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="请输入姓名或昵称"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3.5 pl-11 pr-4 text-sm font-medium focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-gray-700"
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button 
              type="submit"
              disabled={loading}
              className="mt-4 w-full py-4 bg-primary text-white font-bold rounded-xl text-sm shadow-lg shadow-primary/30 hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {loading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <>
                  {isLogin ? '立即登录' : '注册并进入商城'}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
            
          </form>
          
          <div className="mt-8 text-center">
            <p className="text-[11px] text-gray-400">
              登录或注册即代表您同意我们的 <a href="#" className="text-primary hover:underline">服务条款</a> 与 <a href="#" className="text-primary hover:underline">隐私政策</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
