import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ChevronLeft, Share2, ShoppingCart, Heart, Home, Search, MoreHorizontal, X, Plus, Minus, Star } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToCart, cartItems } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [showSpecDrawer, setShowSpecDrawer] = useState(false);
  const [selectedSpecs, setSelectedSpecs] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const cartCount = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }, [cartItems]);

  const [product, setProduct] = useState<any>(null);

  const [reviews, setReviews] = useState<any[]>([]);

  useEffect(() => {
    if (id) {
      fetch(`/api/product/${id}`)
        .then(res => res.json())
        .then(data => {
           let parsedPrice = data.price;
           if (typeof parsedPrice === 'string') {
              parsedPrice = parseFloat(parsedPrice.replace(/[^0-9.]/g, ''));
           }
           setProduct({ ...data, price: parsedPrice });
           
           // Initialize default specs
           if (data.specifications && data.specifications.length > 0) {
             const initialSpecs: Record<string, string> = {};
             data.specifications.forEach((spec: any) => {
               if (!initialSpecs[spec.name]) {
                 initialSpecs[spec.name] = spec.value;
               }
             });
             setSelectedSpecs(initialSpecs);
           }
        })
        .catch(console.error);

      fetch(`/api/products/${id}/reviews`)
        .then(res => res.json())
        .then(data => setReviews(data))
        .catch(console.error);
    }
  }, [id]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (location.state?.openSpec) {
      setShowSpecDrawer(true);
    }
  }, [location.state]);

  const specsGrouped = useMemo(() => {
    if (!product?.specifications) return {};
    return product.specifications.reduce((acc: any, spec: any) => {
      if (!acc[spec.name]) acc[spec.name] = [];
      if (!acc[spec.name].includes(spec.value)) acc[spec.name].push(spec.value);
      return acc;
    }, {});
  }, [product]);

  const isFav = product ? isFavorite(product.id) : false;

  const toggleFavoriteHandler = () => {
    toggleFavorite(product.id);
    if (isFav) {
      showToast('已取消收藏');
    } else {
      showToast('收藏成功');
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2000);
  };

  const handleAddToCart = () => {
    const specString = Object.entries(selectedSpecs).map(([k, v]) => `${k}: ${v}`).join(' ');
    const displayName = specString ? `${product.name} (${specString})` : product.name;

    addToCart({
      id: product.id,
      name: displayName,
      price: product.price,
      image: product.image,
    }, quantity);
    setShowSpecDrawer(false);
    showToast('已加入购物车');
  };

  const handleBuyNow = () => {
    const numericPrice = typeof product.price === 'string' 
      ? parseFloat(product.price.replace(/[^0-9.]/g, '')) 
      : product.price;

    const specString = Object.entries(selectedSpecs).map(([k, v]) => `${k}: ${v}`).join(' ');
    const displayName = specString ? `${product.name} (${specString})` : product.name;

    const buyNowItem = {
      id: product.id,
      name: displayName,
      price: numericPrice,
      image: product.image,
      quantity: quantity
    };
    setShowSpecDrawer(false);
    navigate('/checkout', { state: { buyNowItem } });
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F5F5F5] relative pb-20">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-[40%] left-1/2 -translate-x-1/2 z-[300] bg-inverse-surface/90 text-inverse-on-surface text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg flex items-center animate-fade-in backdrop-blur-md">
          {toastMessage}
        </div>
      )}

      {/* Floating Header */}
      <div className="fixed top-0 inset-x-0 z-[100] px-3 py-3 flex items-center justify-between pointer-events-none">
        <button onClick={handleBack} className="w-8 h-8 bg-black/30 backdrop-blur-md rounded-full flex items-center justify-center text-white pointer-events-auto shadow-sm active:scale-95 transition-transform">
          <ChevronLeft size={20} className="mr-0.5" />
        </button>
      </div>

      {!product ? (
        <div className="pt-20 flex justify-center text-gray-500 text-sm">加载中...</div>
      ) : (
        <>
          {/* Product Image */}
          <div className="w-full h-[100vw] max-h-[500px] relative">
            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          </div>

      {/* Product Info */}
      <div className="bg-white px-4 py-4 shadow-sm z-10 relative mb-3">
        <div className="flex justify-between items-start gap-4 mb-2">
          <div className="flex flex-col gap-1">
            <span className="text-[#ff4b5c] font-extrabold text-2xl flex items-baseline">
              <span className="text-base mr-1">¥</span>
              {product.price}
            </span>
            <h1 className="text-gray-900 font-bold text-base leading-snug line-clamp-2 mt-1">
              {product.name}
            </h1>
          </div>
        </div>
      </div>

      {/* Select Specs Cell */}
      <div 
        className="bg-white px-4 py-4 mb-3 shadow-sm flex items-center justify-between cursor-pointer active:bg-gray-50 transition-colors"
        onClick={() => setShowSpecDrawer(true)}
      >
        <div className="flex flex-col gap-2 w-full">
           <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-4">
                 <span className="text-sm text-gray-500">选择</span>
                 <span className="text-sm text-gray-800">请选择规格</span>
              </div>
              <ChevronLeft size={16} className="text-gray-400 rotate-180" />
           </div>
           <div className="flex flex-wrap gap-2 ml-11">
              {Object.entries(specsGrouped).length > 0 ? (
                Object.entries(specsGrouped).map(([specName, values]: [string, any]) => (
                  <span key={specName} className="bg-gray-50 text-gray-500 px-2 py-1 rounded text-xs truncate max-w-[150px]">
                    {specName}: {values.join('/')}
                  </span>
                ))
              ) : (
                <span className="bg-gray-50 text-gray-500 px-2 py-1 rounded text-xs">默认规格</span>
              )}
           </div>
        </div>
      </div>

      {/* Shipping Info Cell */}
      <div className="bg-white px-4 py-4 mb-3 shadow-sm flex flex-col gap-3">
         <div className="flex items-start gap-4">
            <span className="text-sm text-gray-500 mt-0.5">包邮</span>
            <span className="text-sm text-gray-800 flex-1 leading-relaxed">
              订单满6件包邮(北京市、天津市、河北省、山西...
            </span>
            <ChevronLeft size={16} className="text-gray-400 rotate-180 mt-1" />
         </div>
      </div>

      <div className="bg-white px-4 py-4 mb-3 shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-800 font-bold">商品评价 ({reviews.length})</span>
        </div>
        {reviews.length > 0 ? (
          <div className="flex flex-col gap-4">
            {reviews.map(review => (
              <div key={review.id} className="flex flex-col gap-2 pb-4 border-b border-gray-50 last:border-0 last:pb-0">
                <div className="flex items-center gap-2">
                  {review.user_avatar ? (
                    <img src={review.user_avatar} alt={review.user_name} className="w-6 h-6 rounded-full bg-gray-100 object-cover" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[10px] text-gray-500">{review.user_name?.charAt(0) || '匿'}</div>
                  )}
                  <span className="text-xs text-gray-600">{review.user_name}</span>
                  <div className="flex ml-auto">
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star key={star} size={10} className={star <= review.rating ? "fill-[#ff4b5c] text-[#ff4b5c]" : "fill-gray-200 text-gray-200"} />
                    ))}
                  </div>
                </div>
                {review.comment && <p className="text-xs text-gray-800 leading-relaxed">{review.comment}</p>}
                <span className="text-[10px] text-gray-400">{new Date(review.created_at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        ) : (
          <span className="text-sm text-gray-400">暂无评价，快来抢沙发吧~</span>
        )}
      </div>

      {/* Details Image/Description Placeholder */}
      <div className="bg-white px-4 py-5 flex flex-col items-center">
        <div className="flex items-center gap-4 w-full justify-center mb-6">
          <div className="h-px w-12 bg-gray-200"></div>
          <span className="text-xs text-gray-500">图文详情</span>
          <div className="h-px w-12 bg-gray-200"></div>
        </div>
        <div className="w-full h-[600px] bg-gray-50 rounded-xl flex flex-col items-center justify-center text-gray-400 text-sm">
           <img src={product.image} className="w-full h-full object-cover rounded-xl" />
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-gray-100 flex flex-col z-[100] pb-env-bottom">
        <div className="bg-[#fff1f2] px-4 py-1.5 flex items-center justify-between">
           <div className="flex items-center gap-2">
              <span className="text-[#ff4b5c] text-xs font-bold">满减优惠</span>
              <span className="bg-[#ff4b5c] text-white text-[10px] px-1.5 py-0.5 rounded-full">满100打9.3折</span>
           </div>
           <ChevronLeft size={14} className="text-[#ff4b5c] rotate-180 opacity-60" />
        </div>
        <div className="flex items-center h-[52px]">
          <div className="flex items-center justify-around w-[30%] px-1">
            <button onClick={() => navigate('/')} className="flex flex-col items-center justify-center w-12 text-gray-500 hover:text-gray-900 transition-colors">
              <Home size={18} strokeWidth={2} />
              <span className="text-[9px] mt-0.5">首页</span>
            </button>
            <button onClick={toggleFavoriteHandler} className="flex flex-col items-center justify-center w-12 transition-colors">
              <Heart size={18} strokeWidth={2} className={isFav ? "fill-error text-error" : "text-gray-500"} />
              <span className={`text-[9px] mt-0.5 ${isFav ? "text-error" : "text-gray-500"}`}>收藏</span>
            </button>
          </div>
          <div className="flex items-center w-[70%] h-full">
            <button 
              onClick={() => setShowSpecDrawer(true)} 
              className="flex-1 bg-[#ffe4e6] text-[#ff4b5c] font-bold h-full text-[14px] hover:opacity-90 transition-all cursor-pointer"
            >
              加入购物车
            </button>
            <button 
              onClick={() => setShowSpecDrawer(true)} 
              className="flex-1 bg-[#ff4b5c] text-white font-bold h-full text-[14px] hover:opacity-90 transition-all cursor-pointer"
            >
              立即购买
            </button>
          </div>
        </div>
      </div>

      {/* Specification Drawer */}
      {showSpecDrawer && (
        <div className="fixed inset-0 z-[200] flex items-end">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300" onClick={() => setShowSpecDrawer(false)} />
          <div className="relative w-full bg-white rounded-t-3xl shadow-2xl z-[210] flex flex-col max-h-[85vh] overflow-y-auto animate-slide-up pb-6">
            
            <div className="p-4 flex flex-col gap-4">
              <button onClick={() => setShowSpecDrawer(false)} className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-600 rounded-full transition-colors z-10">
                <X size={20} />
              </button>
              
              <div className="flex gap-4">
                <img src={product.image} alt={product.name} className="w-24 h-24 rounded-lg object-cover bg-white border border-gray-100 shadow-sm" />
                <div className="flex flex-col justify-end pb-1">
                  <span className="text-[#ff4b5c] font-extrabold text-xl flex items-baseline">
                    <span className="text-sm mr-1">¥</span>
                    {product.price}
                  </span>
                  <span className="text-xs text-gray-500 mt-1">库存: 10</span>
                </div>
              </div>

              {Object.entries(specsGrouped).length > 0 ? (
                Object.entries(specsGrouped).map(([specName, values]: [string, any]) => (
                  <div className="flex flex-col gap-3 mt-4" key={specName}>
                    <span className="text-sm font-bold text-gray-800">{specName}</span>
                    <div className="flex flex-wrap gap-3">
                      {values.map((val: string) => (
                        <button
                          key={val}
                          onClick={() => setSelectedSpecs(prev => ({...prev, [specName]: val}))}
                          className={`px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                            selectedSpecs[specName] === val
                              ? 'border border-[#ff4b5c] text-[#ff4b5c] bg-[#fff1f2] font-bold'
                              : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          {val}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col gap-3 mt-4">
                  <span className="text-sm font-bold text-gray-800">规格</span>
                  <div className="flex flex-wrap gap-3">
                    <button className="px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer border border-[#ff4b5c] text-[#ff4b5c] bg-[#fff1f2] font-bold">默认规格</button>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between mt-6">
                <span className="text-sm font-bold text-gray-800">数量</span>
                <div className="flex items-center rounded-lg bg-gray-50 overflow-hidden">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-8 flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-gray-200 transition-colors"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-10 text-center text-sm font-medium text-gray-800 bg-gray-50 h-8 flex items-center justify-center">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-8 flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-gray-200 transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center h-[52px] mt-6 rounded-full overflow-hidden">
              <button 
                onClick={handleAddToCart}
                className="flex-1 bg-[#ffe4e6] text-[#ff4b5c] font-bold h-full text-[14px] hover:opacity-90 transition-all cursor-pointer"
              >
                加入购物车
              </button>
              <button 
                onClick={handleBuyNow}
                className="flex-1 bg-[#ff4b5c] text-white font-bold h-full text-[14px] hover:opacity-90 transition-all cursor-pointer"
              >
                立即购买
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Shopping Cart Icon */}
      <button 
        onClick={() => navigate('/cart')}
        className="fixed right-4 bottom-28 bg-white border border-gray-100 text-[#ff4b5c] p-3.5 rounded-full shadow-[0_8px_24px_rgba(0,0,0,0.12)] hover:bg-gray-50 active:scale-95 transition-all z-40 cursor-pointer flex items-center justify-center group"
      >
        <ShoppingCart size={22} className="group-hover:scale-110 transition-transform" />
        {cartCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-[#ff4b5c] text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full border-2 border-white scale-90 min-w-[18px] text-center">
            {cartCount}
          </span>
        )}
      </button>
      </>)}
    </div>
  );
}
