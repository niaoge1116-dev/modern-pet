import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ShoppingCart } from 'lucide-react';

const CATEGORIES = [
  { id: '新品', name: '⭐️ 新品' },
  { id: '猫粮', name: '🐱 猫粮' },
  { id: '犬粮', name: '🐶 犬粮' },
  { id: '猫罐头', name: '🥫 猫罐头' },
  { id: '汤奶包', name: '🥤 汤奶包' },
  { id: '猫湿粮', name: '🍲 猫湿粮' },
  { id: '猫冻干', name: '🥩 猫冻干' },
  { id: '营养品', name: '🥛 营养品' },
  { id: '猫砂', name: '🐈 猫砂' },
  { id: '犬产品', name: '🐕 犬产品' },
];


export default function Category() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('name') || '新品';
  const [currentCategory, setCurrentCategory] = useState(initialCategory);
  const [subTab, setSubTab] = useState<'猫猫新品' | '狗狗新品'>('猫猫新品');
  const { addToCart } = useCart();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [allProducts, setAllProducts] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(setAllProducts)
      .catch(console.error);
  }, []);

  useEffect(() => {
    const categoryFromUrl = searchParams.get('name');
    if (categoryFromUrl && CATEGORIES.some(c => c.id === categoryFromUrl)) {
      setCurrentCategory(categoryFromUrl);
    }
  }, [searchParams]);

  const handleCategoryChange = (categoryId: string) => {
    setCurrentCategory(categoryId);
    setSearchParams({ name: categoryId });
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2000);
  };

  const getProductCategory = (p: any) => {
    if (p.category) return p.category;
    if (p.tag === '新品' || p.tag === 'New' || p.section === 'new_arrivals') return '新品';
    if (p.name.includes('粮') && !p.name.includes('犬') && !p.name.includes('狗')) return '猫粮';
    if (p.name.includes('罐头')) return '猫罐头';
    if (p.name.includes('泥') || p.name.includes('湿粮')) return '猫湿粮';
    if (p.name.includes('冻干')) return '猫冻干';
    if (p.name.includes('粉') || p.name.includes('补充')) return '营养品';
    if (p.name.includes('牙棒') || p.name.includes('骨') || p.id === 1 || p.id === 4 || p.id === 6 || p.id === 12) return '犬产品';
    return '其他';
  };

  const filteredProducts = useMemo(() => {
    let matchedProducts = allProducts.filter(p => {
      const cat = getProductCategory(p);
      if (currentCategory === '新品') {
        return cat === '新品' || p.section === 'new_arrivals' || p.tag === '新品';
      }
      return cat === currentCategory;
    });

    if (matchedProducts.length === 0) {
      matchedProducts = allProducts.filter(p => p.name.includes(currentCategory) || p.description?.includes(currentCategory));
    }

    if (currentCategory === '新品') {
      return matchedProducts.filter(p => {
        const isDog = p.name.includes('狗') || p.name.includes('犬') || p.name.includes('牙棒') || p.name.includes('骨');
        return subTab === '猫猫新品' ? !isDog : isDog;
      });
    }
    return matchedProducts;
  }, [currentCategory, subTab, allProducts]);

  return (
    <div className="flex h-[calc(100vh-64px)] w-full bg-surface relative overflow-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-[40%] left-1/2 -translate-x-1/2 z-[300] bg-inverse-surface/90 text-inverse-on-surface text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg flex items-center animate-fade-in backdrop-blur-md">
          {toastMessage}
        </div>
      )}

      {/* Left Sidebar */}
      <aside className="w-[100px] bg-surface-container-lowest h-full overflow-y-auto hide-scrollbar flex flex-col shrink-0 pb-32">
        {CATEGORIES.map(category => {
          const isActive = currentCategory === category.id;
          return (
            <button
              key={category.id}
              onClick={() => handleCategoryChange(category.id)}
              className={`py-4 px-2 text-center text-[13px] transition-colors flex items-center justify-center relative cursor-pointer ${
                isActive 
                  ? 'text-error font-extrabold bg-surface' 
                  : 'text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              {isActive && (
                <div className="absolute left-0 top-3 bottom-3 w-1 bg-error rounded-r-md"></div>
              )}
              {category.name}
            </button>
          );
        })}
      </aside>

      {/* Right Content Area */}
      <main className="flex-1 h-full overflow-y-auto bg-surface pb-32 flex flex-col relative">
        {/* Sub Tabs for 新品 */}
        {currentCategory === '新品' && (
          <div className="sticky top-0 bg-surface z-10 px-4 py-3 flex gap-4 border-b border-surface-variant/20">
            <button
              onClick={() => setSubTab('猫猫新品')}
              className={`px-4 py-1.5 rounded-full text-[13px] transition-colors border cursor-pointer ${
                subTab === '猫猫新品'
                  ? 'border-error text-error bg-error/5 font-bold'
                  : 'border-surface-variant text-on-surface-variant hover:border-error/50 hover:text-error'
              }`}
            >
              猫猫新品
            </button>
            <button
              onClick={() => setSubTab('狗狗新品')}
              className={`px-4 py-1.5 rounded-full text-[13px] transition-colors border cursor-pointer ${
                subTab === '狗狗新品'
                  ? 'border-error text-error bg-error/5 font-bold'
                  : 'border-surface-variant text-on-surface-variant hover:border-error/50 hover:text-error'
              }`}
            >
              狗狗新品
            </button>
          </div>
        )}

        <div className="flex flex-col p-4">
          {filteredProducts.length === 0 ? (
            <div className="py-20 text-center text-on-surface-variant text-sm">
              该分类暂无商品
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {filteredProducts.map(product => (
                <div 
                  key={product.id} 
                  className="flex gap-3 pb-5 border-b border-surface-variant/20 group cursor-pointer"
                  onClick={() => navigate(`/product/${product.id}`)}
                >
                  <img src={product.image} alt={product.name} className="w-24 h-24 rounded-lg object-cover bg-surface-container-low shrink-0" />
                  <div className="flex flex-col justify-between flex-1 py-1">
                    <h4 className="font-bold text-sm text-on-surface line-clamp-2 leading-snug">{product.name}</h4>
                    <div className="flex justify-between items-end mt-2">
                      <span className="text-error font-extrabold text-lg flex items-baseline">
                        <span className="text-sm mr-0.5">¥</span>
                        {product.price.toString().includes('.') ? Number(product.price).toFixed(1).replace('.0', '') : product.price}
                      </span>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/product/${product.id}`, { state: { openSpec: true } });
                        }}
                        className="p-1.5 border border-error text-error rounded-full hover:bg-error hover:text-white transition-colors cursor-pointer"
                      >
                        <ShoppingCart size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
