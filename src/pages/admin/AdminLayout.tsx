import React, { useEffect } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { ShieldCheck, LayoutDashboard, Package, ShoppingCart, Users, LogOut, Menu, X } from 'lucide-react';

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/admin/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    navigate('/admin/login');
  };

  const navItems = [
    { path: '/admin', icon: LayoutDashboard, label: '数据大盘' },
    { path: '/admin/products', icon: Package, label: '商品管理' },
    { path: '/admin/orders', icon: ShoppingCart, label: '订单管理' },
    { path: '/admin/users', icon: Users, label: '会员管理' },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#1a1c23] text-white">
      <div className="p-6 flex items-center gap-3 border-b border-white/10 shrink-0">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg">
          <ShieldCheck size={24} className="text-on-primary" />
        </div>
        <div>
          <h2 className="font-extrabold tracking-wide text-lg leading-tight">Admin<span className="text-primary">Pro</span></h2>
          <p className="text-white/50 text-[10px] font-bold uppercase tracking-widest">Management</p>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto py-6 px-4 flex flex-col gap-2">
        <div className="text-white/40 text-xs font-bold uppercase tracking-wider mb-2 px-2">功能导航</div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive 
                  ? 'bg-primary text-on-primary shadow-lg shadow-primary/20 font-bold' 
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-sm">{item.label}</span>
            </Link>
          );
        })}
      </div>
      
      <div className="p-4 border-t border-white/10 shrink-0">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-white/70 hover:bg-error/20 hover:text-error w-full transition-colors"
        >
          <LogOut size={20} />
          <span className="text-sm font-bold">安全退出</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#f4f6f8] overflow-hidden antialiased">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col shadow-2xl z-20">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
          <div className="w-64 h-full relative z-10 animate-slide-right">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-surface-variant/20 flex items-center justify-between px-4 sm:px-8 shrink-0 shadow-sm z-10">
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden p-2 text-on-surface-variant hover:bg-surface-container rounded-lg transition-colors"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu size={24} />
            </button>
            <h1 className="font-bold text-lg text-on-surface hidden sm:block">
              {navItems.find(item => item.path === location.pathname)?.label || '管理后台'}
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <Link to="/" target="_blank" className="text-sm text-primary font-bold hover:underline hidden sm:block">
              访问商城首页 &nearr;
            </Link>
            <div className="h-8 w-[1px] bg-surface-variant/30 mx-2 hidden sm:block"></div>
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-end hidden sm:flex">
                <span className="text-sm font-bold text-on-surface">Super Admin</span>
                <span className="text-[10px] text-on-surface-variant">System Administrator</span>
              </div>
              <div className="w-10 h-10 bg-primary-container rounded-full border-2 border-white shadow-sm flex items-center justify-center">
                <ShieldCheck size={20} className="text-primary" />
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto relative p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
