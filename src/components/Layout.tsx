import React, { useState, useMemo } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, ShoppingBag, Home, LayoutGrid, User, X, ChevronRight, Snowflake, Cookie, Utensils, Bone, ShieldPlus, Beef } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Layout() {
  const location = useLocation();
  const currentPath = location.pathname;
  const { totalQuantity, addToCart } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const navigate = useNavigate();

  const [allSearchableProducts, setAllSearchableProducts] = useState<any[]>([]);

  React.useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        const uniqueIds = new Set();
        const list: any[] = [];
        data.forEach((item: any) => {
          if (!uniqueIds.has(item.id)) {
            uniqueIds.add(item.id);
            list.push({
              id: item.id,
              name: item.name,
              price: typeof item.price === 'number' ? `¥${item.price}` : item.price,
              description: item.description || '',
              image: item.image,
              category: item.category || item.section || ''
            });
          }
        });
        setAllSearchableProducts(list);
      })
      .catch(console.error);
  }, []);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase().trim();
    return allSearchableProducts.filter(p => 
      p.name.toLowerCase().includes(query) || 
      p.description.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query)
    );
  }, [searchQuery, allSearchableProducts]);

  const handleSearchSubmit = (queryText: string) => {
    if (!queryText.trim()) return;
    setIsSearchOpen(false);
    navigate(`/category?name=${queryText.trim()}`);
    setSearchQuery('');
  };

  const handleCategorySelect = (categoryName: string) => {
    setIsMenuOpen(false);
    navigate(`/category?name=${categoryName}`);
  };

  return (
    <div className="bg-surface text-on-surface antialiased h-screen h-[100dvh] flex flex-col overflow-hidden relative">
      {/* TopAppBar */}
      <header className="h-[56px] shrink-0 border-b border-surface-variant/15 flex justify-between items-center px-margin-mobile md:px-margin-desktop max-w-[1440px] w-full mx-auto bg-surface/90 dark:bg-surface-dim/95 backdrop-blur-xl z-50">
        {/* Brand */}
        <div className="flex-1 md:flex-none flex justify-start items-center">
          <Link to="/" className="flex items-center gap-1.5">
            <span className="text-primary font-extrabold text-[20px] tracking-tight">🐾 Modern Pet</span>
            <span className="hidden sm:inline text-on-surface-variant/40 font-light text-xs">|</span>
            <span className="hidden sm:inline text-on-surface-variant font-label-sm text-xs tracking-wider">现代宠物</span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex flex-1 justify-center gap-6 xl:gap-8 items-center">
          <Link to="/" className={`font-label-md text-label-md hover:opacity-80 transition-opacity whitespace-nowrap ${currentPath === '/' ? 'text-primary font-bold' : 'text-on-surface-variant font-medium'}`}>首页</Link>
          <Link to="/category" className={`font-label-md text-label-md hover:opacity-80 transition-opacity whitespace-nowrap ${currentPath.startsWith('/category') ? 'text-primary font-bold' : 'text-on-surface-variant font-medium'}`}>分类</Link>
          <Link to="/profile" className={`font-label-md text-label-md hover:opacity-80 transition-opacity whitespace-nowrap ${currentPath === '/profile' ? 'text-primary font-bold' : 'text-on-surface-variant font-medium'}`}>我的宠物</Link>
        </nav>

        {/* Trailing Action */}
        <div className="flex items-center gap-2 md:gap-4 shrink-0">
          <div className="hidden md:flex items-center bg-surface-container-lowest border border-surface-variant rounded-full px-3 xl:px-4 py-1.5 focus-within:border-primary focus-within:shadow-[0_0_8px_rgba(255,126,103,0.3)] transition-all">
            <input 
              className="bg-transparent border-none outline-none text-body-md font-body-md text-on-surface placeholder:text-on-surface-variant/50 w-32 xl:w-48" 
              placeholder="搜索优质零食..." 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchQuery.trim()) {
                  handleSearchSubmit(searchQuery);
                }
              }}
            />
            <button aria-label="Search Submit" onClick={() => handleSearchSubmit(searchQuery)}>
              <Search className="text-primary hover:opacity-80 transition-opacity" size={20} />
            </button>
          </div>
          <button 
            aria-label="Search" 
            onClick={() => setIsSearchOpen(true)}
            className="md:hidden flex items-center justify-center p-2 text-primary hover:opacity-80 transition-opacity active:scale-95 duration-150"
          >
            <Search size={24} />
          </button>
          <Link to="/cart" aria-label="Cart" className="hidden md:flex items-center justify-center p-2 text-primary hover:opacity-80 transition-opacity active:scale-95 duration-150 relative">
            <ShoppingBag size={24} />
            {totalQuantity > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-on-primary rounded-full text-[10px] font-bold flex items-center justify-center border-2 border-surface">
                {totalQuantity}
              </span>
            )}
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-grow overflow-y-auto relative w-full max-w-[1440px] mx-auto pb-[90px] lg:pb-6">
        <Outlet />
      </div>

      {/* Search Modal Overlay (Mobile & Desktop) */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-[300] flex flex-col bg-surface/95 backdrop-blur-xl p-4 sm:p-6 overflow-hidden">
          <div className="flex items-center gap-3 max-w-3xl w-full mx-auto shrink-0">
            <div className="flex-grow flex items-center bg-surface-container-lowest border border-primary/30 rounded-full px-4 py-2 shadow-sm focus-within:border-primary">
              <Search className="text-primary mr-3 shrink-0" size={20} />
              <input 
                autoFocus
                className="bg-transparent border-none outline-none text-body-md font-body-md text-on-surface placeholder:text-on-surface-variant/50 flex-grow w-full" 
                placeholder="搜索优质零食（如 冻干、磨牙棒、三文鱼）..." 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSearchSubmit(searchQuery);
                  }
                }}
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="p-1 hover:bg-surface-container-high rounded-full shrink-0">
                  <X size={16} />
                </button>
              )}
            </div>
            <button 
              onClick={() => {
                setIsSearchOpen(false);
                setSearchQuery('');
              }}
              className="text-primary font-label-md text-label-md py-2 px-3 hover:bg-surface-container-high rounded-xl transition-all shrink-0"
            >
              取消
            </button>
          </div>

          {/* Search Results */}
          <div className="flex-grow overflow-y-auto max-w-3xl w-full mx-auto mt-6 pb-20">
            {searchQuery.trim() === '' ? (
              <div className="flex flex-col gap-6">
                <h3 className="font-headline-sm text-label-md text-on-surface-variant uppercase tracking-wider font-semibold">热门搜索</h3>
                <div className="flex flex-wrap gap-2.5">
                  {['冻干', '磨牙棒', '三文鱼', '肉干', '罐头', '饼干'].map(tag => (
                    <button
                      key={tag}
                      onClick={() => {
                        setSearchQuery(tag);
                      }}
                      className="px-4 py-2 rounded-full bg-surface-container-low hover:bg-surface-container-high text-label-md text-on-surface font-medium transition-all border border-surface-variant/30 hover:scale-105 active:scale-95"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            ) : searchResults.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <span className="material-symbols-outlined text-[64px] text-surface-dim mb-4" style={{fontVariationSettings: "'FILL' 0"}}>search_off</span>
                <p className="font-headline-md text-body-lg text-on-surface font-semibold mb-1">未找到匹配的健康零食</p>
                <p className="font-body-md text-label-md text-on-surface-variant max-w-xs">试试搜索 冻干、洁齿、肉干 等更通用的词汇吧</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <p className="font-label-sm text-label-sm text-on-surface-variant font-bold">找到 {searchResults.length} 个匹配结果</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {searchResults.map(product => (
                    <div 
                      key={product.id}
                      onClick={() => {
                        setIsSearchOpen(false);
                        setSearchQuery('');
                        navigate(`/product/${product.id}`);
                      }}
                      className="bg-surface-container-lowest border border-surface-variant/10 rounded-2xl p-3 flex gap-4 items-center hover:border-primary/30 hover:shadow-md transition-all group cursor-pointer"
                    >
                      <div className="w-16 h-16 rounded-xl bg-surface-container overflow-hidden shrink-0">
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-grow min-w-0">
                        <h4 className="font-label-md text-label-md font-bold text-on-surface truncate group-hover:text-primary transition-colors">{product.name}</h4>
                        <p className="text-[11px] text-on-surface-variant truncate mt-0.5">{product.description}</p>
                        <span className="font-label-sm text-label-sm text-primary font-bold block mt-1">{product.price}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* BottomNavBar (Mobile & Tablet) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-[100] flex justify-around items-center py-2 px-margin-mobile bg-surface/90 dark:bg-inverse-surface/95 backdrop-blur-xl shadow-[0px_-4px_24px_rgba(0,0,0,0.08)] rounded-t-[24px] h-[76px] border-t border-surface-variant/25">
        <Link to="/" className={`flex flex-col items-center justify-center px-4 py-1 rounded-xl transition-all ${currentPath === '/' ? 'text-primary dark:text-primary-fixed-dim bg-primary-container/10 scale-95' : 'text-on-tertiary-container dark:text-tertiary-fixed-dim hover:bg-surface-container-high'}`}>
          <Home size={22} strokeWidth={currentPath === '/' ? 2.5 : 1.5} />
          <span className={`font-label-sm mt-1 text-[10px] ${currentPath === '/' ? 'font-bold' : ''}`}>首页</span>
        </Link>
        <Link to="/category" className={`flex flex-col items-center justify-center px-4 py-1 rounded-xl transition-all ${currentPath.startsWith('/category') ? 'text-primary dark:text-primary-fixed-dim bg-primary-container/10 scale-95' : 'text-on-tertiary-container dark:text-tertiary-fixed-dim hover:bg-surface-container-high'}`}>
          <LayoutGrid size={22} strokeWidth={currentPath.startsWith('/category') ? 2.5 : 1.5} />
          <span className={`font-label-sm mt-1 text-[10px] ${currentPath.startsWith('/category') ? 'font-bold' : ''}`}>分类</span>
        </Link>
        <Link to="/cart" className={`flex flex-col items-center justify-center px-4 py-1 rounded-xl relative transition-all ${currentPath === '/cart' ? 'text-primary dark:text-primary-fixed-dim bg-primary-container/10 scale-95' : 'text-on-tertiary-container dark:text-tertiary-fixed-dim hover:bg-surface-container-high'}`}>
          <ShoppingBag size={22} strokeWidth={currentPath === '/cart' ? 2.5 : 1.5} />
          <span className={`font-label-sm mt-1 text-[10px] ${currentPath === '/cart' ? 'font-bold' : ''}`}>购物车</span>
          {totalQuantity > 0 && (
            <span className="absolute top-1 right-3 w-4.5 h-4.5 bg-primary text-on-primary rounded-full flex items-center justify-center text-[8px] font-extrabold border-[1.5px] border-surface">
              {totalQuantity}
            </span>
          )}
        </Link>
        <Link to="/profile" className={`flex flex-col items-center justify-center px-4 py-1 rounded-xl transition-all ${currentPath === '/profile' ? 'text-primary dark:text-primary-fixed-dim bg-primary-container/10 scale-95' : 'text-on-tertiary-container dark:text-tertiary-fixed-dim hover:bg-surface-container-high'}`}>
          <User size={22} strokeWidth={currentPath === '/profile' ? 2.5 : 1.5} />
          <span className={`font-label-sm mt-1 text-[10px] ${currentPath === '/profile' ? 'font-bold' : ''}`}>我</span>
        </Link>
      </nav>
    </div>
  );
}
