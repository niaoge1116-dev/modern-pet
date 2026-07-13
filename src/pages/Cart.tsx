import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pencil, Minus, Plus, ArrowRight, Trash2, CheckCircle2, MapPin, CreditCard, RefreshCw, X, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useOrder, Order } from '../context/OrderContext';

export default function Cart() {
  const navigate = useNavigate();
  const { 
    cartItems, 
    updateQuantity, 
    toggleSelect, 
    toggleSelectAll, 
    allSelected,
    subtotal, 
    tax, 
    total,
    removeFromCart,
    addToCart,
    clearCart
  } = useCart();
  
  const { addOrder } = useOrder();
  
  const [isEditing, setIsEditing] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<'wechat' | 'alipay'>('wechat');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isPaymentSuccess, setIsPaymentSuccess] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [recommendedItems, setRecommendedItems] = useState<any[]>([]);

  React.useEffect(() => {
    fetch('/api/products/recommended').then(r => r.json()).then(setRecommendedItems);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleCheckout = () => {
    if (total === 0) {
      showToast('⚠️ 请先选择要购买的宠物零食');
      return;
    }
    navigate('/checkout');
  };

  const handleConfirmPayment = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      setIsPaymentSuccess(true);
      
      const newOrder: Order = {
        id: `SPF${new Date().toISOString().replace(/\D/g, '').slice(0, 8)}${Math.floor(Math.random() * 1000)}`,
        status: '商家处理中',
        tab: '待发货',
        date: new Date().toISOString().split('T')[0],
        total: total,
        image: cartItems.filter(i => i.selected)[0]?.image || '',
        name: cartItems.filter(i => i.selected)[0]?.name || '多个商品合并订单',
        quantity: cartItems.filter(i => i.selected).reduce((sum, item) => sum + item.quantity, 0),
        logistics: '商家正在打包中...'
      };
      addOrder(newOrder);

      // Automatically close success overlay and empty cart after a few seconds
      setTimeout(() => {
        setIsCheckoutModalOpen(false);
        setIsPaymentSuccess(false);
        clearCart();
        showToast('🎉 支付成功！已为您打包派送');
      }, 2500);
    }, 1500);
  };

  return (
    <main className="flex-grow w-full px-margin-mobile md:px-margin-desktop py-10 flex flex-col md:flex-row gap-16 pb-[160px] md:pb-[100px] relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[300] bg-inverse-surface/95 text-inverse-on-surface text-xs font-bold px-5 py-3 rounded-2xl shadow-lg flex items-center gap-2 animate-fade-in backdrop-blur-md">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Cart Main Content */}
      <div className="w-full md:w-2/3 flex flex-col gap-6">
        <div className="flex justify-between items-end mb-4 border-b border-surface-variant pb-2">
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-background font-bold">购物车</h1>
          {cartItems.length > 0 && (
            <button 
              onClick={() => setIsEditing(!isEditing)}
              className="text-primary font-label-md text-label-md hover:opacity-80 transition-opacity flex items-center gap-1 font-bold cursor-pointer"
            >
              <Pencil size={16} /> {isEditing ? '完成' : '编辑'}
            </button>
          )}
        </div>

        {/* Cart Items List */}
        <div className="flex flex-col gap-4">
          {cartItems.length === 0 ? (
             <div className="flex flex-col items-center justify-center py-20 text-center bg-surface-container-low/30 rounded-[32px] border border-dashed border-surface-variant/40 p-6">
                <span className="text-[54px] text-surface-dim mb-4">🐾</span>
                <h3 className="font-headline-md text-headline-md text-on-background font-extrabold text-lg mb-2">您的购物车空空如也</h3>
                <p className="font-body-md text-body-md text-on-surface-variant mb-8 max-w-xs text-xs leading-relaxed">您的购物车里还没有任何商品。让我们为您的宠物找点高品质的春季天然有机零食吧！</p>
             </div>
          ) : (
            <>
              <div className="flex items-center gap-2 px-2 pb-2">
                <input 
                  type="checkbox" 
                  checked={allSelected} 
                  onChange={toggleSelectAll}
                  className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary focus:ring-offset-background bg-surface-container-lowest accent-primary cursor-pointer" 
                />
                <span className="font-label-md text-on-surface-variant cursor-pointer font-bold text-sm" onClick={toggleSelectAll}>全选</span>
              </div>
              {cartItems.map((item) => (
                <div key={item.id} className="ambient-shadow bg-surface-container-lowest rounded-[24px] p-4 flex items-center gap-4 transition-shadow duration-300 ambient-shadow-hover relative">
                  <div className="flex-shrink-0">
                    <input 
                      checked={item.selected} 
                      onChange={() => toggleSelect(item.id)}
                      className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary focus:ring-offset-background bg-surface-container-lowest accent-primary cursor-pointer" 
                      type="checkbox" 
                    />
                  </div>
                  <div className="w-20 h-20 md:w-28 md:h-28 bg-surface-container-low rounded-xl overflow-hidden flex-shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex flex-col flex-grow justify-between h-full py-1">
                    <div className="flex justify-between items-start gap-1">
                      <div>
                        <h3 className="font-headline-md text-sm md:text-base font-bold text-on-background line-clamp-1">{item.name}</h3>
                        <p className="text-xs text-on-surface-variant mt-0.5 line-clamp-1">{item.description}</p>
                      </div>
                      {isEditing && (
                        <button 
                          onClick={() => {
                            removeFromCart(item.id);
                            showToast(`🗑️ 已移除商品: ${item.name}`);
                          }}
                          className="text-error hover:bg-error-container/20 p-1.5 rounded-full transition-colors shrink-0"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                    <div className="flex justify-between items-end mt-3">
                      <span className="font-headline-md text-sm md:text-base text-primary font-bold">${item.price.toFixed(2)}</span>
                      <div className="flex items-center gap-3 bg-surface-container-low rounded-full px-2 py-1.5">
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity - 1)} 
                          className="text-on-surface-variant hover:text-primary transition-colors p-0.5"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="font-label-md text-xs font-bold text-on-background w-4 text-center">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity + 1)} 
                          className="text-on-surface-variant hover:text-primary transition-colors p-0.5"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Recommendations Section */}
        <div className="mt-12">
          <h2 className="font-headline-md text-base font-extrabold text-on-background mb-4">猜你喜欢</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {recommendedItems.map(item => (
              <div key={item.id} className="ambient-shadow bg-surface-container-lowest rounded-[24px] overflow-hidden flex flex-col group transition-shadow duration-300 ambient-shadow-hover">
                <div className="h-[120px] w-full bg-surface-container-low overflow-hidden relative">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  {item.tag && (
                    <span className="absolute top-2 left-2 bg-secondary/20 text-secondary font-label-sm text-[10px] px-2 py-0.5 rounded-full backdrop-blur-md font-bold">{item.tag}</span>
                  )}
                </div>
                <div className="p-3.5 flex flex-col gap-1.5">
                  <h4 className="font-label-md text-xs font-bold text-on-background line-clamp-1">{item.name}</h4>
                  <span className="font-body-md text-xs text-primary font-extrabold">{item.price}</span>
                  <button 
                    onClick={() => {
                      navigate(`/product/${item.id}`, { state: { openSpec: true } });
                    }}
                    className="mt-1.5 w-full py-1.5 border border-primary/30 text-primary font-label-md text-xs font-bold rounded-lg hover:bg-primary hover:text-on-primary transition-all cursor-pointer"
                  >
                    选规格
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Order Summary (Desktop Sticky) */}
      <div className="hidden md:block w-1/3">
        <div className="sticky top-[100px] ambient-shadow bg-surface-container-lowest rounded-[24px] p-8 flex flex-col gap-6 border border-surface-variant/20">
          <h2 className="font-headline-md text-lg font-extrabold text-on-background">订单摘要</h2>
          <div className="flex flex-col gap-3">
            <div className="flex justify-between text-sm">
              <span className="text-on-surface-variant">商品小计</span>
              <span className="text-on-background font-semibold">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-on-surface-variant">运费</span>
              <span className="text-on-background font-semibold text-secondary">免费</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-on-surface-variant">税费 (8%)</span>
              <span className="text-on-background font-semibold">${tax.toFixed(2)}</span>
            </div>
          </div>
          <div className="border-t border-surface-variant pt-4 flex justify-between items-center mt-2">
            <span className="font-headline-md text-base font-extrabold text-on-background">总计</span>
            <span className="font-headline-lg text-xl text-primary font-extrabold">${total.toFixed(2)}</span>
          </div>
          <button 
            onClick={handleCheckout}
            disabled={total === 0}
            className="w-full bg-primary text-on-primary font-label-md text-sm font-bold py-3.5 rounded-xl hover:opacity-95 transition-all mt-4 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm active:scale-98"
          >
            去结算 <ArrowRight size={18} />
          </button>
        </div>
      </div>

      {/* Sticky Checkout Bar (Mobile) */}
      <div className="md:hidden fixed bottom-[64px] left-0 w-full bg-surface-container-lowest/95 backdrop-blur-md border-t border-surface-variant/20 p-4 px-margin-mobile flex justify-between items-center rounded-t-[24px] z-40 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
        <div className="flex flex-col">
          <span className="text-[10px] text-on-surface-variant font-bold">合计 ({cartItems.filter(i => i.selected).length}件)</span>
          <span className="font-headline-md text-lg text-primary font-extrabold">${total.toFixed(2)}</span>
        </div>
        <button 
          onClick={handleCheckout}
          disabled={total === 0}
          className="bg-primary text-on-primary font-label-md text-xs font-bold py-3 px-6 rounded-xl shadow-sm hover:opacity-95 transition-all flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
        >
          去结算 ({cartItems.filter(i => i.selected).length})
        </button>
      </div>

      {/* Checkout Steps Overlay bottom-sheet */}
      {isCheckoutModalOpen && (
        <div className="fixed inset-0 z-[280] flex items-end justify-center">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
            onClick={() => !isProcessingPayment && !isPaymentSuccess && setIsCheckoutModalOpen(false)}
          />
          
          {/* Sheet Body */}
          <div className="relative w-full max-w-md bg-surface p-6 rounded-t-[32px] shadow-2xl z-[290] flex flex-col gap-5 max-h-[85vh] overflow-y-auto border-t border-surface-variant/30 animate-slide-up pb-10">
            {isPaymentSuccess ? (
              /* Success State */
              <div className="flex flex-col items-center justify-center py-12 text-center animate-fade-in">
                <CheckCircle2 size={56} className="text-secondary mb-4 animate-bounce" />
                <h3 className="text-lg font-extrabold text-on-surface">支付成功 🐾</h3>
                <p className="text-xs text-on-surface-variant mt-2 max-w-xs leading-relaxed">
                  您的款项 $ {total.toFixed(2)} 已支付成功！<br />
                  我们正极速打包您的春季有机美味零食，将第一时间发货。
                </p>
                <div className="mt-6 flex flex-col items-center gap-1">
                  <span className="text-[10px] text-primary font-bold">小店春季特惠 • 全程顺丰冷链包邮</span>
                  <span className="text-[9px] text-on-surface-variant/50">正在自动为您清理购物车...</span>
                </div>
              </div>
            ) : (
              /* Payment Information Checkout Screen */
              <>
                <div className="flex justify-between items-center pb-2 border-b border-surface-variant/30">
                  <h3 className="font-headline-md text-base font-extrabold text-on-background flex items-center gap-2">
                    <ShoppingBag size={18} className="text-primary" /> 确认订单
                  </h3>
                  {!isProcessingPayment && (
                    <button 
                      onClick={() => setIsCheckoutModalOpen(false)}
                      className="p-1 hover:bg-surface-container-high rounded-full transition-colors"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>

                {/* Delivery Address Block */}
                <div className="bg-surface-container-low p-4 rounded-2xl flex items-start gap-3 border border-surface-variant/20">
                  <MapPin size={18} className="text-primary shrink-0 mt-0.5" />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs font-bold text-on-surface">收货人：萌宠饲养员 138****8888</span>
                    <span className="text-[11px] text-on-surface-variant leading-relaxed">北京市朝阳区幸福大街100号萌宠家园 A栋 302室</span>
                  </div>
                </div>

                {/* Selected Products list preview */}
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">商品清单</span>
                  <div className="max-h-[140px] overflow-y-auto flex flex-col gap-2 pr-1">
                    {cartItems.filter(item => item.selected).map(item => (
                      <div key={item.id} className="flex justify-between items-center bg-surface-container-lowest/80 p-2 rounded-xl text-xs border border-surface-variant/10">
                        <div className="flex items-center gap-2">
                          <img src={item.image} alt={item.name} className="w-8 h-8 rounded-lg object-cover" />
                          <div className="flex flex-col">
                            <span className="font-semibold line-clamp-1">{item.name}</span>
                            <span className="text-[10px] text-on-surface-variant">x {item.quantity}</span>
                          </div>
                        </div>
                        <span className="font-bold text-primary">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Payment Selection Block */}
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">选择支付方式</span>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={isProcessingPayment}
                      onClick={() => setSelectedPayment('wechat')}
                      className={`p-3 rounded-xl border flex items-center justify-center gap-2 transition-all cursor-pointer ${selectedPayment === 'wechat' ? 'border-primary bg-primary/5 font-bold text-primary' : 'border-outline-variant bg-surface-container-lowest text-on-surface'}`}
                    >
                      <span className="text-emerald-500 font-bold text-sm">微信支付</span>
                    </button>
                    <button
                      type="button"
                      disabled={isProcessingPayment}
                      onClick={() => setSelectedPayment('alipay')}
                      className={`p-3 rounded-xl border flex items-center justify-center gap-2 transition-all cursor-pointer ${selectedPayment === 'alipay' ? 'border-primary bg-primary/5 font-bold text-primary' : 'border-outline-variant bg-surface-container-lowest text-on-surface'}`}
                    >
                      <span className="text-sky-500 font-bold text-sm">支付宝</span>
                    </button>
                  </div>
                </div>

                {/* Pricing Summary Breakdown */}
                <div className="bg-surface-container-low p-4 rounded-2xl flex flex-col gap-2 text-xs border border-surface-variant/20">
                  <div className="flex justify-between text-on-surface-variant">
                    <span>商品小计</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-on-surface-variant">
                    <span>估算税费</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-on-surface-variant font-bold">
                    <span>实付总计</span>
                    <span className="text-primary text-sm">${total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Confirm Pay Button */}
                <button
                  type="button"
                  onClick={handleConfirmPayment}
                  disabled={isProcessingPayment}
                  className="w-full py-4.5 bg-primary text-on-primary font-bold rounded-xl text-xs shadow-md hover:opacity-95 transition-all flex items-center justify-center gap-2 active:scale-98 disabled:opacity-60 cursor-pointer"
                >
                  {isProcessingPayment ? (
                    <>
                      <RefreshCw className="animate-spin text-on-primary shrink-0" size={16} />
                      安全支付中，请稍候...
                    </>
                  ) : (
                    `确认并支付 $${total.toFixed(2)}`
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
