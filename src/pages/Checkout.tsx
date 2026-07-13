import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAddress } from '../context/AddressContext';
import { useOrder } from '../context/OrderContext';
import { ChevronLeft, MoreHorizontal, Store, Plus, Check } from 'lucide-react';

export default function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems, clearSelected } = useCart();
  const { addresses, selectedAddress, setSelectedAddress } = useAddress();
  const { addOrder } = useOrder();
  const [message, setMessage] = useState('');
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2000);
  };

  // Check if we came from "Buy Now" on a single product
  const buyNowItem = location.state?.buyNowItem;

  const checkoutItems = buyNowItem ? [buyNowItem] : cartItems.filter(item => item.selected);
  const total = checkoutItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const totalQuantity = checkoutItems.reduce((sum, item) => sum + item.quantity, 0);
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleBack = () => {
    navigate(-1);
  };

  const handleSubmit = () => {
    if (!selectedAddress) {
      showToast('请先选择或添加收货地址');
      return;
    }

    const coverItem = checkoutItems[0];
    if (!coverItem) return;
    
    const orderId = 'SPF' + Date.now().toString().slice(-8) + Math.floor(Math.random() * 10);
    
    addOrder({
      id: orderId,
      status: '等待买家付款',
      tab: '待付款',
      date: new Date().toISOString().split('T')[0],
      total: total,
      image: coverItem.image,
      name: checkoutItems.length > 1 ? `${coverItem.name} 等${totalQuantity}件商品` : coverItem.name,
      quantity: totalQuantity,
      logistics: '等待付款',
      items: checkoutItems
    });
    
    if (!buyNowItem) {
      clearSelected();
    }
    
    navigate('/payment', { state: { orderId }, replace: true });
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F5F5F5] relative pb-[120px]">
      {/* Top Header */}
      <div className="fixed top-0 inset-x-0 z-[100] px-3 py-3 flex items-center justify-between pointer-events-none">
        <button onClick={handleBack} className="w-8 h-8 flex items-center justify-center pointer-events-auto active:scale-95 transition-transform text-gray-800">
          <ChevronLeft size={24} />
        </button>
        <div className="font-medium text-gray-800 text-lg">
          结算
        </div>
        <div className="flex gap-2 pointer-events-auto bg-black/10 backdrop-blur-md rounded-full px-2 py-1">
          <button className="w-6 h-6 flex items-center justify-center shadow-sm active:scale-95 transition-transform text-gray-800">
            <MoreHorizontal size={18} />
          </button>
          <div className="w-px h-4 bg-gray-400 my-auto"></div>
          <button className="w-6 h-6 flex items-center justify-center shadow-sm active:scale-95 transition-transform text-gray-800">
            <span className="w-3 h-3 rounded-full border-[1.5px] border-gray-800 flex items-center justify-center">
              <span className="w-1 h-1 bg-gray-800 rounded-full"></span>
            </span>
          </button>
        </div>
      </div>
      
      {/* Gradient Background Top */}
      <div className="absolute top-0 inset-x-0 h-[220px] bg-gradient-to-b from-[#ffb6b9] to-[#F5F5F5] z-0"></div>

      <div className="relative z-10 px-3 pt-16 flex flex-col gap-3">
        {/* Address Block */}
        {selectedAddress ? (
          <div 
            onClick={() => setIsAddressModalOpen(true)}
            className="bg-white rounded-xl p-4 flex items-center justify-between shadow-sm cursor-pointer active:bg-gray-50 min-h-[90px]"
          >
            <div className="flex flex-col gap-1 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-800 text-sm">{selectedAddress.name}</span>
                <span className="text-gray-500 text-xs">{selectedAddress.phone}</span>
                {selectedAddress.isDefault && (
                  <span className="bg-[#ff4b5c]/10 text-[#ff4b5c] text-[10px] px-1.5 py-0.5 rounded font-bold">默认</span>
                )}
              </div>
              <p className="text-xs text-gray-600 leading-relaxed pr-6 mt-1">{selectedAddress.location}</p>
            </div>
            <ChevronLeft size={18} className="rotate-180 text-gray-400 shrink-0" />
          </div>
        ) : (
          <div 
            onClick={() => setIsAddressModalOpen(true)}
            className="bg-white rounded-xl p-5 flex items-center justify-center text-gray-500 gap-1 text-sm shadow-sm cursor-pointer active:bg-gray-50 min-h-[90px]"
          >
            <Plus size={16} /> 请添加收货地址
          </div>
        )}

        {/* Shop & Items */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden pb-4">
          <div className="px-4 py-3 border-b border-gray-50 flex items-center gap-2 text-sm font-bold text-gray-800">
            <Store size={16} /> 憨憨宠物零食铺
          </div>
          
          <div className="flex flex-col">
            {checkoutItems.map((item, idx) => (
              <div key={idx} className="p-4 flex gap-3">
                <img src={item.image} alt={item.name} className="w-20 h-20 rounded-lg object-cover bg-gray-100" />
                <div className="flex-1 flex flex-col">
                  <span className="text-sm font-medium text-gray-800 leading-snug line-clamp-2">{item.name}</span>
                  <div className="text-[11px] text-gray-500 mt-2 self-start py-1">
                    口味: 鸡肉 规格: 一罐85g x{item.quantity}
                  </div>
                  <div className="mt-auto text-right text-sm">
                    ¥{item.price.toFixed(2)}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="px-4 py-3 flex items-center justify-between border-t border-gray-50 text-sm mt-2">
            <span className="text-gray-600">配送方式</span>
            <span className="text-gray-800">快递配送</span>
          </div>
          
          <div className="px-4 py-3 flex items-center justify-between border-t border-gray-50 text-sm">
            <div className="flex items-center gap-1 text-gray-600">
               <span className="bg-[#ffb6b9] text-white text-[10px] px-1 rounded">惠</span> 优惠券
            </div>
            <div className="flex items-center text-gray-400">
               暂无优惠券可用 <ChevronLeft size={16} className="rotate-180 ml-1" />
            </div>
          </div>

          <div className="px-4 py-3 flex items-center justify-between border-t border-gray-50 text-sm">
            <span className="text-gray-600">运费</span>
            <span className="text-[#ff4b5c]">¥0.00</span>
          </div>

          <div className="px-4 py-3 flex items-center border-t border-gray-50 text-sm">
            <input 
              type="text" 
              placeholder="买家留言" 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full bg-transparent outline-none placeholder:text-gray-400 text-gray-800"
            />
          </div>
          
          <div className="px-4 py-3 flex items-center justify-end border-t border-gray-50 text-sm gap-2">
            <span className="text-gray-500">共{totalQuantity}件 小计:</span>
            <span className="text-[#ff4b5c]">¥{total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-gray-100 flex flex-col z-[100] pb-env-bottom shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        <div className="bg-[#fff1f2] px-4 py-2 flex items-center justify-center text-xs">
           <span className="text-gray-800">还差<span className="text-[#ff4b5c]">{(Math.max(0, 100 - total)).toFixed(2)}元</span>满100打9.3折</span>
        </div>
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-baseline gap-1">
             <span className="text-sm font-medium text-gray-800">合计:</span>
             <span className="text-[#ff4b5c] font-bold text-lg">¥{total.toFixed(2)}</span>
          </div>
          <button 
            onClick={handleSubmit} 
            className="bg-[#ff4b5c] text-white font-bold px-8 h-10 rounded-full text-[14px] hover:opacity-90 transition-all cursor-pointer active:scale-95"
          >
            提交订单
          </button>
        </div>
      </div>

      {/* Address Selection Modal */}
      {isAddressModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-end justify-center">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/65 backdrop-blur-xs transition-opacity duration-300 pointer-events-auto"
            onClick={() => setIsAddressModalOpen(false)}
          />
          {/* Bottom Sheet Body */}
          <div className="relative w-full max-w-md bg-white rounded-t-3xl shadow-2xl z-[210] flex flex-col max-h-[80vh] overflow-hidden animate-slide-up pb-8 pt-5">
            <div className="px-6 pb-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-base font-bold text-gray-800">选择收货地址</h3>
              <button 
                onClick={() => setIsAddressModalOpen(false)}
                className="text-xs font-bold text-gray-500 hover:text-gray-800 px-2.5 py-1 bg-gray-100 rounded-full"
              >
                关闭
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-3">
              {addresses.length > 0 ? (
                addresses.map((addr) => {
                  const isSelected = selectedAddress?.id === addr.id;
                  return (
                    <div
                      key={addr.id}
                      onClick={() => {
                        setSelectedAddress(addr);
                        setIsAddressModalOpen(false);
                      }}
                      className={`border p-4 rounded-2xl relative cursor-pointer transition-all flex items-start gap-3 ${
                        isSelected 
                          ? 'border-[#ff4b5c] bg-[#ff4b5c]/5 shadow-sm' 
                          : 'border-gray-100 bg-gray-50/50 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex-1 flex flex-col gap-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-800 text-sm">{addr.name}</span>
                          <span className="text-gray-500 text-xs">{addr.phone}</span>
                          {addr.isDefault && (
                            <span className="bg-[#ff4b5c]/10 text-[#ff4b5c] text-[9px] px-1.5 py-0.5 rounded font-bold">
                              默认
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-600 leading-relaxed pr-2">
                          {addr.location}
                        </p>
                      </div>
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-[#ff4b5c] text-white flex items-center justify-center shrink-0 mt-0.5">
                          <Check size={12} strokeWidth={3} />
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-gray-400 text-xs">
                  暂无收货地址信息，请前往添加
                </div>
              )}

              <button
                onClick={() => {
                  setIsAddressModalOpen(false);
                  navigate('/profile');
                }}
                className="w-full py-3.5 mt-2 rounded-xl border border-dashed border-[#ff4b5c] text-[#ff4b5c] font-bold text-xs hover:bg-[#ff4b5c]/5 transition-all flex items-center justify-center gap-2"
              >
                + 前往地址管理添加新地址
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800 text-white px-6 py-3 rounded-xl text-sm font-medium z-[300] shadow-xl animate-fade-in whitespace-nowrap">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
