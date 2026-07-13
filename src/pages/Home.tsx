import React, { useState, useMemo, useRef, useEffect } from 'react';
import { ArrowRight, Snowflake, Cookie, Utensils, Bone, ShieldPlus, Beef, Plus, Heart, ShoppingCart, SlidersHorizontal, Check, RefreshCw, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const { addToCart } = useCart();
  const { favorites, toggleFavorite: toggleGlobalFavorite } = useFavorites();
  const navigate = useNavigate();

  // Stateful interactive structures
  const [newArrivals, setNewArrivals] = useState<any[]>([]);
  const [treatsList, setTreatsList] = useState<any[]>([]);
  const [moreProducts, setMoreProducts] = useState<any[]>([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState('全部');
  const [activePriceFilter, setActivePriceFilter] = useState('全部');
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasLoadedMore, setHasLoadedMore] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/products/new_arrivals').then(r => r.json()).then(setNewArrivals);
    fetch('/api/products/all_treats').then(r => r.json()).then(setTreatsList);
    fetch('/api/products/more_products').then(r => r.json()).then(setMoreProducts);
  }, []);

  const newArrivalsRef = useRef<HTMLDivElement>(null);
  const autoPlayTimerRef = useRef<number | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const scrollNewArrivals = (direction: 'left' | 'right') => {
    if (newArrivalsRef.current) {
      const scrollAmount = window.innerWidth < 768 ? window.innerWidth * 0.8 : 340;
      newArrivalsRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  useEffect(() => {
    const startAutoPlay = () => {
      autoPlayTimerRef.current = window.setInterval(() => {
        if (newArrivalsRef.current && !isDragging) {
          const container = newArrivalsRef.current;
          // check if we are at the end
          if (container.scrollLeft + container.clientWidth >= container.scrollWidth - 10) {
            container.scrollTo({ left: 0, behavior: 'smooth' });
          } else {
            scrollNewArrivals('right');
          }
        }
      }, 4000);
    };

    startAutoPlay();

    return () => {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
    };
  }, [isDragging]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleToggleFavorite = (id: number, name: string) => {
    toggleGlobalFavorite(id);
    if (favorites.includes(id)) {
      showToast(`💔 取消收藏: ${name}`);
    } else {
      showToast(`❤️ 成功加入收藏夹: ${name}`);
    }
  };

  const handleLoadMore = () => {
    if (isLoadingMore || hasLoadedMore) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      setTreatsList([...treatsList, ...moreProducts]);
      setIsLoadingMore(false);
      setHasLoadedMore(true);
      showToast("✨ 成功加载更多春季天然零食！");
    }, 700);
  };

  const handleCategoryClick = (e: React.MouseEvent, category: string) => {
    e.preventDefault();
    navigate(`/category?name=${category}`);
  };

  // Filter products by category & price range
  const filteredTreats = useMemo(() => {
    return treatsList.filter(item => {
      // 1. Category filter matches
      if (activeCategoryFilter !== '全部') {
        const titleMatch = item.name.includes(activeCategoryFilter);
        const descMatch = item.description.includes(activeCategoryFilter);
        const tagMatch = item.tag?.includes(activeCategoryFilter);
        // Hardcoded product id properties mapping to actual categories
        const catMap: Record<number, string> = {
          1: '洁齿', 4: '洁齿', 12: '洁齿',
          2: '冻干', 5: '冻干', 13: '冻干', 14: '冻干',
          3: '补充剂',
          6: '饼干', 7: '肉干', 11: '肉干'
        };
        const currentCategory = catMap[item.id] || '其它';
        if (!titleMatch && !descMatch && !tagMatch && currentCategory !== activeCategoryFilter) {
          return false;
        }
      }
      // 2. Price filter matches
      const priceNum = typeof item.price === 'number' ? item.price : parseFloat(String(item.price).replace('$', '').replace('¥', ''));
      if (activePriceFilter === '15以下') {
        return priceNum < 15;
      } else if (activePriceFilter === '15-25') {
        return priceNum >= 15 && priceNum <= 25;
      } else if (activePriceFilter === '25以上') {
        return priceNum > 25;
      }
      return true;
    });
  }, [treatsList, activeCategoryFilter, activePriceFilter]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!newArrivalsRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - newArrivalsRef.current.offsetLeft);
    setScrollLeft(newArrivalsRef.current.scrollLeft);
  };
  const handleMouseLeave = () => setIsDragging(false);
  const handleMouseUp = () => setIsDragging(false);
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !newArrivalsRef.current) return;
    e.preventDefault();
    const x = e.pageX - newArrivalsRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    newArrivalsRef.current.scrollLeft = scrollLeft - walk;
  };

  return (
    <main className="px-margin-mobile md:px-margin-desktop flex flex-col gap-10 md:gap-16 pb-10">
      {/* Dynamic Floating Toast feedback */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[300] bg-inverse-surface/95 text-inverse-on-surface text-xs font-bold px-5 py-3 rounded-2xl shadow-lg flex items-center gap-2 animate-fade-in backdrop-blur-md">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Announcement Bar */}
      <div className="w-full bg-primary/10 rounded-xl py-3 px-4 mt-4 md:mt-6 overflow-hidden">
        <div className="whitespace-nowrap font-label-md text-[11px] md:text-label-md text-primary tracking-wide text-center">
          ✨ 天然零食买2送1 • 全场包邮 • 探索全新的春季有机系列 ✨
        </div>
      </div>

      {/* Hero Banner */}
      <section className="relative w-full h-[442px] md:h-[574px] rounded-[32px] overflow-hidden shadow-level-1 group">
        <div className="absolute inset-0 bg-gradient-to-t from-surface-tint/60 via-transparent to-transparent z-10"></div>
        <img 
          alt="Happy dog" 
          className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-1000 ease-out" 
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuAc-PXPfELrSbHQul8qh6qp9yrovq7lV_D2dmDOYsmGUP_-Ux9KT5hW4RL6XO1q866r-PKEhsyonUXsINMS9JHPhS9LflSthTv0--y5E7KF_C95yxN5rO9aWhrC96D3LnLvJRJubzFQtiW-o56034U8t81Srk_BZ5DhYUQ6bcxn65uzEcOHHMMjegpFxr3761mYfw9QNZRMXuEqQ0wMWEYWFCAPGUGZwmzfBeXDyhb4isIvpiZ7Iv2xsfMC9Fn47m5O33f01vz0CKBK" 
        />
        <div className="absolute bottom-0 left-0 p-6 sm:p-10 md:p-16 z-20 flex flex-col gap-3 md:gap-4 max-w-2xl w-full">
          <span className="font-label-md text-[10px] md:text-label-md text-primary-fixed bg-surface/20 backdrop-blur-md px-3 py-1 rounded-full w-fit border border-primary-fixed/30">春季系列</span>
          <h2 className="font-display-lg text-2xl sm:text-headline-lg-mobile md:text-display-lg text-on-primary leading-tight break-words">每一口都是纯净的快乐。</h2>
          <p className="font-body-md text-xs md:text-body-md text-surface-container-lowest/90 mb-2 md:mb-4 max-w-[90%] break-words">探索我们由兽医推荐的天然零食系列，可持续采购，为宠物的健康与快乐加分。</p>
          <button 
            onClick={() => navigate('/category')} 
            className="bg-primary text-on-primary font-label-md text-xs md:text-label-md px-6 py-3 md:px-8 md:py-4 rounded-lg shadow-level-1 hover:bg-on-primary-container transition-colors w-fit flex items-center gap-2"
          >
            立即选购
            <ArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* Grid Categories */}
      <section className="flex flex-col gap-6">
        <h3 className="font-headline-md text-headline-md text-on-surface">按类别浏览</h3>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-4 sm:gap-6 md:gap-8">
          <a onClick={(e) => handleCategoryClick(e, '冻干')} className="flex flex-col items-center gap-2 sm:gap-3 group cursor-pointer">
            <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full bg-surface-container-lowest ambient-shadow flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-primary transition-all duration-300 ambient-shadow-hover mx-auto">
              <Snowflake className="w-6 h-6 sm:w-8 sm:h-8" strokeWidth={1.5} />
            </div>
            <span className="font-label-md text-xs sm:text-label-sm md:text-label-md text-on-surface-variant text-center font-semibold">冻干</span>
          </a>
          <a onClick={(e) => handleCategoryClick(e, '饼干')} className="flex flex-col items-center gap-2 sm:gap-3 group cursor-pointer">
            <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full bg-surface-container-lowest ambient-shadow flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-primary transition-all duration-300 ambient-shadow-hover mx-auto">
              <Cookie className="w-6 h-6 sm:w-8 sm:h-8" strokeWidth={1.5} />
            </div>
            <span className="font-label-md text-xs sm:text-label-sm md:text-label-md text-on-surface-variant text-center font-semibold">饼干</span>
          </a>
          <a onClick={(e) => handleCategoryClick(e, '罐头')} className="flex flex-col items-center gap-2 sm:gap-3 group cursor-pointer">
            <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full bg-surface-container-lowest ambient-shadow flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-primary transition-all duration-300 ambient-shadow-hover mx-auto">
              <Utensils className="w-6 h-6 sm:w-8 sm:h-8" strokeWidth={1.5} />
            </div>
            <span className="font-label-md text-xs sm:text-label-sm md:text-label-md text-on-surface-variant text-center font-semibold">罐头</span>
          </a>
          <a onClick={(e) => handleCategoryClick(e, '洁齿')} className="flex flex-col items-center gap-2 sm:gap-3 group cursor-pointer">
            <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full bg-surface-container-lowest ambient-shadow flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-primary transition-all duration-300 ambient-shadow-hover mx-auto">
              <Bone className="w-6 h-6 sm:w-8 sm:h-8" strokeWidth={1.5} />
            </div>
            <span className="font-label-md text-xs sm:text-label-sm md:text-label-md text-on-surface-variant text-center font-semibold">洁齿</span>
          </a>
          
          <a onClick={(e) => handleCategoryClick(e, '补充剂')} className="flex flex-col items-center gap-2 sm:gap-3 group cursor-pointer">
            <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full bg-surface-container-lowest ambient-shadow flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-primary transition-all duration-300 ambient-shadow-hover mx-auto">
              <ShieldPlus className="w-6 h-6 sm:w-8 sm:h-8" strokeWidth={1.5} />
            </div>
            <span className="font-label-md text-xs sm:text-label-sm md:text-label-md text-on-surface-variant text-center font-semibold">补充剂</span>
          </a>
          <a onClick={(e) => handleCategoryClick(e, '肉干')} className="flex flex-col items-center gap-2 sm:gap-3 group cursor-pointer">
            <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full bg-surface-container-lowest ambient-shadow flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-primary transition-all duration-300 ambient-shadow-hover mx-auto">
              <Beef className="w-6 h-6 sm:w-8 sm:h-8" strokeWidth={1.5} />
            </div>
            <span className="font-label-md text-xs sm:text-label-sm md:text-label-md text-on-surface-variant text-center font-semibold">肉干</span>
          </a>
        </div>
      </section>

      {/* Featured Section (Horizontal Scroll Carousel) */}
      <section className="flex flex-col gap-6 overflow-hidden relative">
        <div className="flex justify-between items-end">
          <h3 className="font-headline-md text-headline-md text-on-surface">新品上市</h3>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => navigate('/category')} 
              className="font-label-md text-label-md text-primary hover:opacity-80 flex items-center gap-1 cursor-pointer font-bold mr-2"
            >
              查看全部 <ArrowRight size={16} />
            </button>
            <div className="hidden md:flex gap-1">
              <button onClick={() => scrollNewArrivals('left')} className="w-8 h-8 rounded-full border border-surface-variant flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high transition-colors">
                 <ChevronLeft size={16} />
              </button>
              <button onClick={() => scrollNewArrivals('right')} className="w-8 h-8 rounded-full border border-surface-variant flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high transition-colors">
                 <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
        <div 
          ref={newArrivalsRef}
          onMouseDown={handleMouseDown}
          onMouseLeave={handleMouseLeave}
          onMouseUp={handleMouseUp}
          onMouseMove={handleMouseMove}
          className={`flex overflow-x-auto gap-gutter pb-4 hide-scrollbar -mx-margin-mobile px-margin-mobile md:-mx-margin-desktop md:px-margin-desktop ${!isDragging ? 'scroll-smooth snap-x snap-mandatory' : 'cursor-grabbing select-none'}`}
        >
          {newArrivals.map(item => (
            <article 
              key={item.id} 
              onClick={() => navigate(`/product/${item.id}`)}
              className="w-[75vw] sm:w-[60vw] max-w-[280px] md:max-w-[320px] bg-surface-container-lowest rounded-[24px] ambient-shadow ambient-shadow-hover transition-all duration-300 flex flex-col overflow-hidden snap-start shrink-0 relative group cursor-pointer"
            >
              <div className="absolute top-4 left-4 z-10 flex gap-2">
                {item.tag && (
                  <span className="bg-secondary/15 text-secondary font-label-sm text-label-sm px-3 py-1 rounded-full backdrop-blur-md">{item.tag}</span>
                )}
              </div>
              <div className="absolute top-4 right-4 z-10">
                <button 
                  onClick={(e) => { e.stopPropagation(); handleToggleFavorite(item.id, item.name); }}
                  className="w-8 h-8 bg-surface-container-lowest/80 backdrop-blur-sm rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container-lowest transition-all active:scale-90"
                >
                  <Heart size={18} className={favorites.includes(item.id) ? "fill-primary text-primary" : "text-on-surface-variant"} />
                </button>
              </div>
              <div className="h-48 md:h-56 w-full bg-surface-container overflow-hidden pointer-events-none">
                <img alt={item.name} className="w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-500" src={item.image} />
              </div>
              <div className="p-4 flex flex-col gap-2 flex-grow pointer-events-none">
                <div className="flex justify-between items-start gap-2">
                  <h4 className="font-headline-md text-body-lg font-bold text-on-surface leading-tight min-w-0 break-words">{item.name}</h4>
                  <span className="font-headline-md text-body-lg text-primary shrink-0">¥{item.price}</span>
                </div>
                <p className="font-body-md text-label-md text-on-surface-variant font-normal leading-relaxed">{item.description}</p>
                <div className="mt-auto pt-4 pointer-events-auto">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/product/${item.id}`, { state: { openSpec: true } });
                    }}
                    className="w-full bg-transparent border-2 border-primary text-primary font-label-md text-label-md py-2.5 rounded-lg hover:bg-primary hover:text-on-primary transition-colors flex justify-center items-center gap-2 font-bold"
                  >
                    <ShoppingCart size={18} /> 添加
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      
      {/* All Treats Section */}
      <section className="flex flex-col gap-6 pt-4">
        <div className="flex justify-between items-center pb-2 border-b border-surface-variant">
           <div className="flex items-center gap-2">
             <h3 className="font-headline-md text-headline-md text-on-surface">全部零食</h3>
             {(activeCategoryFilter !== '全部' || activePriceFilter !== '全部') && (
               <span className="bg-primary/10 text-primary text-[10px] px-2 py-0.5 rounded-full font-bold">已筛选</span>
             )}
           </div>
           <button 
             onClick={() => setIsFilterOpen(true)} 
             className="text-on-surface-variant hover:text-primary flex items-center gap-1 border border-surface-variant/40 px-3 py-1.5 rounded-full hover:bg-surface-container-high transition-colors text-xs font-semibold"
           >
             <SlidersHorizontal size={14} className="text-primary" />
             <span className="font-label-md text-xs font-bold">筛选</span>
           </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredTreats.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center py-16 text-center bg-surface-container-low/30 rounded-[28px] border border-dashed border-surface-variant/50">
              <SlidersHorizontal size={36} className="text-surface-dim mb-3" />
              <p className="font-label-md text-on-surface font-extrabold text-sm mb-1">未找到符合当前筛选条件的零食</p>
              <p className="text-xs text-on-surface-variant max-w-xs mb-4">您可以重置筛选条件来查看我们完整的春季有机零食列表</p>
              <button 
                onClick={() => {
                  setActiveCategoryFilter('全部');
                  setActivePriceFilter('全部');
                  showToast("✨ 已成功重置所有筛选条件！");
                }}
                className="px-5 py-2 rounded-full bg-primary text-on-primary text-xs font-bold hover:opacity-90 active:scale-95 transition-all shadow-sm"
              >
                重置筛选条件
              </button>
            </div>
          ) : (
            <>
              {filteredTreats.map((treat) => (
                 <article 
                   key={treat.id} 
                   onClick={() => navigate(`/product/${treat.id}`)}
                   className="bg-surface-container-lowest rounded-[24px] ambient-shadow flex flex-col overflow-hidden relative group h-full cursor-pointer"
                 >
                   {treat.tag && (
                      <div className="absolute top-4 left-4 z-10">
                        <span className="bg-secondary/15 text-secondary font-label-sm text-label-sm px-3 py-1 rounded-full backdrop-blur-md">{treat.tag}</span>
                      </div>
                   )}
                   <div className="absolute top-4 right-4 z-10">
                     <button 
                       onClick={() => handleToggleFavorite(treat.id, treat.name)}
                       className="w-8 h-8 bg-surface-container-lowest/80 backdrop-blur-sm rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container-lowest transition-all active:scale-90"
                     >
                       <Heart size={18} className={favorites.includes(treat.id) ? "fill-primary text-primary" : "text-on-surface-variant"} />
                     </button>
                   </div>
                   <div className="h-48 md:h-64 w-full bg-surface-container overflow-hidden shrink-0">
                     <img alt={treat.name} className="w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-500" src={treat.image} />
                   </div>
                   <div className="p-4 flex flex-col gap-2 flex-grow">
                     <div className="flex justify-between items-start gap-2">
                       <div>
                         <h4 className="font-headline-md text-body-lg font-bold text-on-surface leading-tight break-words">{treat.name}</h4>
                         <p className="font-body-md text-label-md text-on-surface-variant font-normal mt-1 leading-relaxed line-clamp-2">{treat.description}</p>
                       </div>
                       <span className="font-headline-md text-body-lg text-primary font-bold shrink-0">¥{treat.price}</span>
                     </div>
                     <div className="mt-auto pt-4">
                       <button 
                         onClick={() => {
                           navigate(`/product/${treat.id}`, { state: { openSpec: true } });
                         }}
                         className="w-full bg-surface-container-low text-primary font-label-md text-label-md py-3 rounded-lg hover:bg-primary hover:text-on-primary transition-all flex justify-center items-center gap-2 border border-primary/20 font-bold"
                       >
                         <Plus size={18} /> 选规格
                       </button>
                     </div>
                   </div>
                 </article>
              ))}
              
              {!hasLoadedMore && (
                <div className="col-span-full flex justify-center mt-4">
                  <button 
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                    className="w-fit px-8 py-3.5 rounded-full border border-primary/30 font-label-md text-label-md text-primary hover:bg-primary hover:text-on-primary transition-all flex items-center gap-2 font-bold disabled:opacity-50"
                  >
                    {isLoadingMore ? (
                      <>
                        <RefreshCw className="animate-spin text-primary shrink-0" size={16} />
                        正在探索更多春季美味...
                      </>
                    ) : (
                      "加载更多春季天然零食"
                    )}
                  </button>
                </div>
              )}
              {hasLoadedMore && (
                <div className="col-span-full mt-8 text-center text-xs text-on-surface-variant/60 font-bold py-4 border-t border-surface-variant/20 max-w-xs mx-auto">
                  🐾 已经为您展示了全部 10 款春季优选健康零食 🐾
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Filter Bottom Sheet Modal */}
      {isFilterOpen && (
        <div className="fixed inset-0 z-[250] flex items-end justify-center">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
            onClick={() => setIsFilterOpen(false)}
          />
          {/* Sheet Body */}
          <div className="relative w-full max-w-md bg-surface p-6 rounded-t-[32px] shadow-2xl z-[260] flex flex-col gap-6 max-h-[85vh] overflow-y-auto border-t border-surface-variant/30 animate-slide-up pb-10">
            <div className="flex justify-between items-center pb-3 border-b border-surface-variant/30">
              <h3 className="font-headline-md text-headline-md text-on-background font-extrabold flex items-center gap-2">
                <SlidersHorizontal size={20} className="text-primary" /> 商品筛选
              </h3>
              <button 
                onClick={() => setIsFilterOpen(false)}
                className="p-1 hover:bg-surface-container-high rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Category filter section */}
            <div className="flex flex-col gap-2.5">
              <span className="font-label-sm text-xs text-on-surface-variant font-bold">按分类筛选</span>
              <div className="flex flex-wrap gap-2">
                {['全部', '冻干', '饼干', '罐头', '洁齿', '补充剂', '肉干'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategoryFilter(cat)}
                    className={`px-4 py-2 rounded-full font-label-md text-xs transition-all flex items-center gap-1.5 ${activeCategoryFilter === cat ? 'bg-primary text-on-primary font-bold shadow-sm scale-105' : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high border border-surface-variant/25'}`}
                  >
                    {activeCategoryFilter === cat && <Check size={12} />}
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Price filter section */}
            <div className="flex flex-col gap-2.5">
              <span className="font-label-sm text-xs text-on-surface-variant font-bold">价格范围</span>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: '全部价格', value: '全部' },
                  { label: '$15 以下', value: '15以下' },
                  { label: '$15 - $25', value: '15-25' },
                  { label: '$25 以上', value: '25以上' }
                ].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setActivePriceFilter(opt.value)}
                    className={`px-4 py-2 rounded-full font-label-md text-xs transition-all flex items-center gap-1.5 ${activePriceFilter === opt.value ? 'bg-primary text-on-primary font-bold shadow-sm scale-105' : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high border border-surface-variant/25'}`}
                  >
                    {activePriceFilter === opt.value && <Check size={12} />}
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-surface-variant/30 mt-2 shrink-0">
              <button
                onClick={() => {
                  setActiveCategoryFilter('全部');
                  setActivePriceFilter('全部');
                  showToast("✨ 已重置所有筛选条件！");
                }}
                className="py-3 rounded-xl border border-outline text-label-md font-bold hover:bg-surface-container-low text-on-surface transition-colors text-xs"
              >
                重置
              </button>
              <button
                onClick={() => setIsFilterOpen(false)}
                className="py-3 rounded-xl bg-primary text-on-primary text-label-md font-bold hover:opacity-90 shadow-sm transition-opacity text-xs"
              >
                确定 (共 {filteredTreats.length} 款)
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
