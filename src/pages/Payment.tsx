import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOrder } from '../context/OrderContext';
import { ChevronLeft, CheckCircle2, RefreshCw } from 'lucide-react';

export default function Payment() {
  const navigate = useNavigate();
  const location = useLocation();
  const { orders, updateOrderStatus } = useOrder();
  
  const orderId = location.state?.orderId;
  const currentOrder = orders.find(o => o.id === orderId);
  
  const total = currentOrder ? currentOrder.total : (location.state?.total || 0);

  useEffect(() => {
    if (!orderId) {
      navigate('/profile', { replace: true });
    }
  }, [orderId, navigate]);
  
  const [selectedPayment, setSelectedPayment] = useState<'wechat' | 'alipay'>('wechat');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleBack = () => {
    navigate(-1);
  };

  const handleConfirmPayment = () => {
    if (!orderId) return;
    setIsProcessing(true);
    // Simulate payment process
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      
      updateOrderStatus(orderId, '待发货', '等待商家发货', '商家正在打包中...');
      
      setTimeout(() => {
        navigate('/profile', { replace: true });
      }, 2000);
    }, 1500);
  };

  if (isSuccess) {
    return (
      <div className="flex flex-col min-h-screen bg-white relative items-center justify-center p-6">
        <CheckCircle2 size={64} className="text-[#ff4b5c] mb-6 animate-bounce" />
        <h3 className="text-xl font-extrabold text-gray-800 mb-2">支付成功 🐾</h3>
        <p className="text-sm text-gray-500 text-center max-w-[280px] leading-relaxed">
          您的款项 ¥{total.toFixed(2)} 已支付成功！<br />
          我们正极速打包您的宝贝，将第一时间发货。
        </p>
        <span className="text-xs text-gray-400 mt-8">正在自动为您跳转首页...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#F5F5F5] relative pb-[120px]">
      {/* Top Header */}
      <div className="fixed top-0 inset-x-0 z-[100] px-3 py-3 flex items-center justify-between bg-white border-b border-gray-100">
        <button onClick={handleBack} className="w-8 h-8 flex items-center justify-center active:scale-95 transition-transform text-gray-800">
          <ChevronLeft size={24} />
        </button>
        <div className="font-medium text-gray-800 text-lg">
          确认付款
        </div>
        <div className="w-8"></div>
      </div>

      <div className="pt-20 px-4 flex flex-col items-center">
        <div className="text-sm text-gray-500 mt-4">支付剩余时间 14:59</div>
        <div className="text-4xl font-extrabold text-gray-800 mt-2 mb-8">
          <span className="text-2xl mr-1">¥</span>{total.toFixed(2)}
        </div>

        <div className="w-full bg-white rounded-xl shadow-sm overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-gray-50 text-sm font-bold text-gray-800">
            选择支付方式
          </div>
          
          <button 
            onClick={() => setSelectedPayment('wechat')}
            className="flex items-center justify-between p-4 border-b border-gray-50 active:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-emerald-500 rounded flex items-center justify-center text-white font-bold">微</div>
              <span className="text-sm text-gray-800">微信支付</span>
            </div>
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedPayment === 'wechat' ? 'border-[#ff4b5c]' : 'border-gray-300'}`}>
              {selectedPayment === 'wechat' && <div className="w-3 h-3 bg-[#ff4b5c] rounded-full" />}
            </div>
          </button>

          <button 
            onClick={() => setSelectedPayment('alipay')}
            className="flex items-center justify-between p-4 active:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-sky-500 rounded flex items-center justify-center text-white font-bold">支</div>
              <span className="text-sm text-gray-800">支付宝</span>
            </div>
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedPayment === 'alipay' ? 'border-[#ff4b5c]' : 'border-gray-300'}`}>
              {selectedPayment === 'alipay' && <div className="w-3 h-3 bg-[#ff4b5c] rounded-full" />}
            </div>
          </button>
        </div>
      </div>

      <div className="fixed bottom-0 inset-x-0 bg-white p-4 pb-env-bottom shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        <button
          onClick={handleConfirmPayment}
          disabled={isProcessing}
          className="w-full bg-[#ff4b5c] text-white font-bold py-3.5 rounded-full text-[15px] hover:opacity-90 transition-all cursor-pointer active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {isProcessing ? (
            <>
              <RefreshCw className="animate-spin" size={18} />
              处理中...
            </>
          ) : (
            `确认支付 ¥${total.toFixed(2)}`
          )}
        </button>
      </div>
    </div>
  );
}
