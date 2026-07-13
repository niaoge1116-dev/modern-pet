import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Wallet, Truck, Package, CheckCircle, Headset, MapPin, PawPrint, 
  HelpCircle, Settings, ChevronRight, X, Plus, Trash2, Shield, Heart, BellRing, Compass, ShoppingCart,
  ShoppingBag, CheckCircle2, RefreshCw, ChevronLeft, MoreHorizontal, User, LogOut, Star
} from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useCart } from '../context/CartContext';
import { useOrder } from '../context/OrderContext';
import { useAddress } from '../context/AddressContext';

export default function Profile() {
  const navigate = useNavigate();
  const [activeDrawer, setActiveDrawer] = useState<'orders' | 'addresses' | 'pets' | 'help' | 'settings' | 'favorites' | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);

  React.useEffect(() => {
    const userId = localStorage.getItem('user_id');
    if (!userId) {
      navigate('/login');
      return;
    }
    
    fetch('/api/profile', {
      headers: { 'Authorization': userId }
    })
    .then(res => {
      if (!res.ok) {
        localStorage.removeItem('user_id');
        navigate('/login');
        throw new Error('Unauthorized');
      }
      return res.json();
    })
    .then(data => {
      setUserProfile(data);
      if (data && data.name) {
        setMyProfile(prev => ({
          ...prev,
          nickname: data.name,
          avatar: data.avatar || prev.avatar,
          phone: data.phone || prev.phone,
        }));
      }
    });
  }, []);
  
  // Profile State matching the uploaded image mockup
  const [myProfile, setMyProfile] = useState({
    id: '4935799',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAc-PXPfELrSbHQul8qh6qp9yrovq7lV_D2dmDOYsmGUP_-Ux9KT5hW4RL6XO1q866r-PKEhsyonUXsINMS9JHPhS9LflSthTv0--y5E7KF_C95yxN5rO9aWhrC96D3LnLvJRJubzFQtiW-o56034U8t81Srk_BZ5DhYUQ6bcxn65uzEcOHHMMjegpFxr3761mYfw9QNZRMXuEqQ0wMWEYWFCAPGUGZwmzfBeXDyhb4isIvpiZ7Iv2xsfMC9Fn47m5O33f01vz0CKBK',
    nickname: '小蔡',
    realName: '', // empty means "请输入姓名"
    gender: '', // empty means "请选择"
    birthDate: '', // empty means "请选择"
    phone: '151****7904'
  });

  const [editingProfileField, setEditingProfileField] = useState<'nickname' | 'realName' | 'gender' | 'birthDate' | 'phone' | 'avatar' | null>(null);
  const [tempEditValue, setTempEditValue] = useState('');
  
  const { favorites, favoriteProducts, toggleFavorite } = useFavorites();
  const { addToCart } = useCart();
  const { orders: ordersData, updateOrderStatus, deleteOrder, points, addPoints } = useOrder();
  const { addresses, addAddress, deleteAddress, setDefaultAddress } = useAddress();
  
  // Evaluation State
  const [evaluatingOrder, setEvaluatingOrder] = useState<any>(null);
  const [evaluationStars, setEvaluationStars] = useState(5);
  const [evaluationComment, setEvaluationComment] = useState('');
  
  // Addresses State
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [newAddrName, setNewAddrName] = useState('');
  const [newAddrPhone, setNewAddrPhone] = useState('');
  const [newAddrLocation, setNewAddrLocation] = useState('');

  // Orders State
  const [activeOrderTab, setActiveOrderTab] = useState('all');
  const [paymentOrder, setPaymentOrder] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState<'wechat' | 'alipay' | 'card'>('wechat');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isPaymentSuccess, setIsPaymentSuccess] = useState(false);
  
  const filteredOrders = activeOrderTab === 'all' ? ordersData : ordersData.filter(o => o.tab === activeOrderTab);

  // State for Pet Profiles
  const [petsList, setPetsList] = useState<any[]>([]);

  const fetchPets = () => {
    const userId = localStorage.getItem('user_id');
    if (!userId) return;
    fetch('/api/pets', { headers: { Authorization: `Bearer ${userId}` } })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          const mapped = data.map(p => ({
            id: p.id,
            name: p.name,
            type: p.type,
            suffix: p.suffix,
            birthDate: p.birth_date,
            gender: p.gender,
            weight: p.weight
          }));
          setPetsList(mapped);
        }
      });
  };

  useEffect(() => {
    fetchPets();
  }, []);
  const [editingPetId, setEditingPetId] = useState<number | null>(null);
  const [newPetName, setNewPetName] = useState('');
  const [newPetType, setNewPetType] = useState('柯基犬');
  const [newPetBirthDate, setNewPetBirthDate] = useState('2025-01-01');
  const [newPetGender, setNewPetGender] = useState('男生');
  const [newPetWeight, setNewPetWeight] = useState('5.0 kg');

  const calculateAge = (birthDate: string) => {
    if (!birthDate) return '未知';
    const birth = new Date(birthDate);
    const now = new Date();
    const diffTime = now.getTime() - birth.getTime();
    if (diffTime < 0) return '尚未出生';
    const diffDays = diffTime / (1000 * 60 * 60 * 24); 
    const years = diffDays / 365.25;
    if (years < 1) {
      const months = Math.floor(years * 12);
      return `${Math.max(1, months)} 个月`;
    }
    return `${years.toFixed(1)} 岁`.replace('.0', '');
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const openOrders = (tab: string = 'all') => {
    setActiveOrderTab(tab);
    setActiveDrawer('orders');
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddrName.trim() || !newAddrPhone.trim() || !newAddrLocation.trim()) {
      showToast('⚠️ 请完整填写收货信息');
      return;
    }
    addAddress(newAddrName, newAddrPhone, newAddrLocation);
    setIsAddingAddress(false);
    setNewAddrName('');
    setNewAddrPhone('');
    setNewAddrLocation('');
    showToast('🎉 新地址添加成功');
  };

  const handleSetDefaultAddress = (id: number) => {
    setDefaultAddress(id);
    showToast('✨ 已设为默认地址');
  };

  const handleDeleteAddress = (id: number) => {
    deleteAddress(id);
    showToast('🗑️ 已删除该地址');
  };

  const handleAddPet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPetName.trim()) {
      showToast('⚠️ 宠物昵称不能为空哦');
      return;
    }
    const petSuffix = newPetType.includes('猫') ? '🐱' : '🐾';
    const userId = localStorage.getItem('user_id');
    if (!userId) return;
    
    fetch('/api/pets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userId}` },
      body: JSON.stringify({
        name: newPetName,
        type: newPetType,
        suffix: petSuffix,
        birth_date: newPetBirthDate,
        gender: newPetGender,
        weight: newPetWeight
      })
    }).then(() => {
      fetchPets();
      setNewPetName('');
      showToast(`🎉 成功为您录入宠物档案：${newPetName}`);
    });
  };

  const handleSavePet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPetName.trim()) {
      showToast('⚠️ 宠物昵称不能为空哦');
      return;
    }
    const petSuffix = newPetType.includes('猫') ? '🐱' : '🐾';
    const userId = localStorage.getItem('user_id');
    if (!userId || !editingPetId) return;

    fetch(`/api/pets/${editingPetId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userId}` },
      body: JSON.stringify({
        name: newPetName,
        type: newPetType,
        suffix: petSuffix,
        birth_date: newPetBirthDate,
        gender: newPetGender,
        weight: newPetWeight
      })
    }).then(() => {
      fetchPets();
      setEditingPetId(null);
      setNewPetName('');
      showToast(`🎉 成功更新档案：${newPetName}`);
    });
  };

  const startEditPet = (pet: any) => {
    setEditingPetId(pet.id);
    setNewPetName(pet.name);
    setNewPetType(pet.type);
    setNewPetBirthDate(pet.birthDate || '2025-01-01');
    setNewPetGender(pet.gender);
    setNewPetWeight(pet.weight);
  };

  const cancelEditPet = () => {
    setEditingPetId(null);
    setNewPetName('');
  };

  const handleDeletePet = (id: number, name: string) => {
    const userId = localStorage.getItem('user_id');
    if (!userId) return;
    fetch(`/api/pets/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userId}` }
    }).then(() => {
      fetchPets();
      showToast(`🗑️ 已移除 ${name} 的宠物档案`);
    });
  };

  return (
    <main className="flex flex-col items-center px-margin-mobile md:px-margin-desktop py-10 max-w-3xl mx-auto gap-10 w-full pb-[140px] lg:pb-[100px] relative">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[300] bg-inverse-surface/95 text-inverse-on-surface text-xs font-bold px-5 py-3 rounded-2xl shadow-lg flex items-center gap-2 animate-fade-in backdrop-blur-md">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Profile Header */}
      <section className="flex flex-col items-center mt-4">
        <div className="relative">
          <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-surface-container-lowest shadow-lg">
            <img src={myProfile.avatar} alt="Profile" className="w-full h-full object-cover" />
          </div>
          <div className="absolute bottom-0 right-0 bg-primary text-on-primary rounded-full p-1.5 border-2 border-surface-container-lowest flex items-center justify-center">
            <CheckCircle size={14} className="text-white" />
          </div>
        </div>
        <h2 className="font-headline-lg text-xl md:text-2xl font-extrabold text-on-background mt-4 mb-2">{myProfile.nickname}</h2>
        <span className="bg-primary/10 text-primary font-label-sm text-xs px-3.5 py-1 rounded-full flex items-center gap-1 font-bold">
          <Shield size={12} /> {userProfile?.tag || '加载中...'}
        </span>
      </section>

      {/* Stats Row */}
      <section className="w-full flex justify-center gap-4">
        <div 
          onClick={() => setActiveDrawer('favorites')}
          className="flex-1 bg-surface-container-lowest rounded-[24px] ambient-shadow p-4 flex flex-col items-center justify-center gap-1 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-surface-variant/10"
        >
          <span className="font-headline-md text-lg md:text-xl font-extrabold text-primary">{favorites.length}</span>
          <span className="font-label-sm text-xs text-on-surface-variant font-medium">收藏</span>
        </div>
        <div 
          onClick={() => setActiveDrawer('orders')}
          className="flex-1 bg-surface-container-lowest rounded-[24px] ambient-shadow p-4 flex flex-col items-center justify-center gap-1 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-surface-variant/10"
        >
          <span className="font-headline-md text-lg md:text-xl font-extrabold text-primary">{ordersData.length}</span>
          <span className="font-label-sm text-xs text-on-surface-variant font-medium">订单</span>
        </div>
        <div 
          onClick={() => showToast(`✨ 您的 ${userProfile?.points || 0} 积分永久有效，可兑换无门槛券！`)}
          className="flex-1 bg-surface-container-lowest rounded-[24px] ambient-shadow p-4 flex flex-col items-center justify-center gap-1 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-surface-variant/10"
        >
          <span className="font-headline-md text-lg md:text-xl font-extrabold text-primary">{userProfile?.points || 0}</span>
          <span className="font-label-sm text-xs text-on-surface-variant font-medium">积分</span>
        </div>
      </section>

      {/* My Orders */}
      <section className="w-full bg-surface-container-lowest rounded-[32px] ambient-shadow p-6 flex flex-col gap-6 border border-surface-variant/20">
        <div className="flex justify-between items-center border-b border-surface-variant pb-4">
          <h3 className="font-headline-md text-base font-extrabold text-on-background">我的订单</h3>
          <button 
            onClick={() => openOrders('all')} 
            className="text-primary font-label-md text-xs font-bold flex items-center hover:opacity-80 transition-opacity cursor-pointer"
          >
            查看全部 <ChevronRight size={16} />
          </button>
        </div>
        
        {/* Five Functional Order Status Buttons */}
        <div className="grid grid-cols-5 gap-2 pt-2">
          <div 
            onClick={() => openOrders('待付款')} 
            className="flex flex-col items-center gap-2 cursor-pointer group relative"
          >
             <div className="w-12 h-12 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant group-hover:bg-primary/10 group-hover:text-primary transition-all">
                <Wallet size={20} strokeWidth={2} />
             </div>
             <span className="font-label-sm text-[11px] text-on-surface-variant font-bold group-hover:text-primary transition-colors">待付款</span>
             {ordersData.filter(o => o.tab === '待付款').length > 0 && (
               <span className="absolute -top-1 right-2 bg-primary text-on-primary text-[10px] w-5 h-5 flex items-center justify-center rounded-full border-2 border-surface-container-lowest font-bold">
                 {ordersData.filter(o => o.tab === '待付款').length}
               </span>
             )}
          </div>

          <div 
            onClick={() => openOrders('待发货')} 
            className="flex flex-col items-center gap-2 cursor-pointer group relative"
          >
             <div className="w-12 h-12 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant group-hover:bg-primary/10 group-hover:text-primary transition-all">
                <Truck size={20} strokeWidth={2} />
             </div>
             <span className="font-label-sm text-[11px] text-on-surface-variant font-bold group-hover:text-primary transition-colors">待发货</span>
             {ordersData.filter(o => o.tab === '待发货').length > 0 && (
               <span className="absolute -top-1 right-2 bg-primary text-on-primary text-[10px] w-5 h-5 flex items-center justify-center rounded-full border-2 border-surface-container-lowest font-bold">
                 {ordersData.filter(o => o.tab === '待发货').length}
               </span>
             )}
          </div>

          <div 
            onClick={() => openOrders('待收货')} 
            className="flex flex-col items-center gap-2 cursor-pointer group relative"
          >
             <div className="w-12 h-12 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant group-hover:bg-primary/10 group-hover:text-primary transition-all">
                <Package size={20} strokeWidth={2} />
             </div>
             <span className="font-label-sm text-[11px] text-on-surface-variant font-bold group-hover:text-primary transition-colors">待收货</span>
             {ordersData.filter(o => o.tab === '待收货').length > 0 && (
               <span className="absolute -top-1 right-2 bg-primary text-on-primary text-[10px] w-5 h-5 flex items-center justify-center rounded-full border-2 border-surface-container-lowest font-bold">
                 {ordersData.filter(o => o.tab === '待收货').length}
               </span>
             )}
          </div>

          <div 
            onClick={() => openOrders('已完成')} 
            className="flex flex-col items-center gap-2 cursor-pointer group"
          >
             <div className="w-12 h-12 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant group-hover:bg-primary/10 group-hover:text-primary transition-all">
                <CheckCircle size={20} strokeWidth={2} />
             </div>
             <span className="font-label-sm text-[11px] text-on-surface-variant font-bold group-hover:text-primary transition-colors">已完成</span>
          </div>

          <div 
            onClick={() => openOrders('售后')} 
            className="flex flex-col items-center gap-2 cursor-pointer group"
          >
             <div className="w-12 h-12 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant group-hover:bg-primary/10 group-hover:text-primary transition-all">
                <Headset size={20} strokeWidth={2} />
             </div>
             <span className="font-label-sm text-[11px] text-on-surface-variant font-bold group-hover:text-primary transition-colors">售后</span>
          </div>
        </div>
      </section>

      {/* More Services */}
      <section className="w-full flex flex-col gap-4">
        <h3 className="font-headline-md text-base font-extrabold text-on-background mb-1">更多服务</h3>
        <div className="w-full bg-surface-container-lowest rounded-[32px] ambient-shadow flex flex-col overflow-hidden border border-surface-variant/20">
          
          {/* Service: 收货地址 */}
          <div onClick={() => setActiveDrawer('addresses')} className="flex items-center justify-between p-5 border-b border-surface-container cursor-pointer hover:bg-surface-container/50 transition-all group">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <MapPin size={18} />
              </div>
              <span className="text-sm text-on-background font-bold group-hover:text-primary transition-colors">收货地址管理</span>
            </div>
            <ChevronRight className="text-on-surface-variant group-hover:text-primary transition-all" size={18} />
          </div>
          
          {/* Service: 宠物档案 */}
          <div onClick={() => setActiveDrawer('pets')} className="flex items-center justify-between p-5 border-b border-surface-container cursor-pointer hover:bg-surface-container/50 transition-all group">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                <PawPrint size={18} />
              </div>
              <span className="text-sm text-on-background font-bold group-hover:text-primary transition-colors">爱宠健康档案</span>
            </div>
            <ChevronRight className="text-on-surface-variant group-hover:text-primary transition-all" size={18} />
          </div>
          
          {/* Service: 帮助中心 */}
          <div onClick={() => setActiveDrawer('help')} className="flex items-center justify-between p-5 border-b border-surface-container cursor-pointer hover:bg-surface-container/50 transition-all group">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                <HelpCircle size={18} />
              </div>
              <span className="text-sm text-on-background font-bold group-hover:text-primary transition-colors">常见问题与帮助</span>
            </div>
            <ChevronRight className="text-on-surface-variant group-hover:text-primary transition-all" size={18} />
          </div>
          
          {/* Service: 个人资料 */}
          <div onClick={() => setActiveDrawer('settings')} className="flex items-center justify-between p-5 cursor-pointer hover:bg-surface-container/50 transition-all group">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                <User size={18} />
              </div>
              <span className="text-sm text-on-background font-bold group-hover:text-primary transition-colors">个人资料设置</span>
            </div>
            <ChevronRight className="text-on-surface-variant group-hover:text-primary transition-all" size={18} />
          </div>
        </div>
      </section>

      {/* ================= DRAWERS CONTAINER ================= */}
      
      {/* 1. ORDERS DRAWER */}
      {activeDrawer === 'orders' && (
        <div className="fixed inset-0 z-[250] flex items-end justify-center">
          <div className="fixed inset-0 bg-black/65 backdrop-blur-xs" onClick={() => setActiveDrawer(null)} />
          <div className="relative w-full max-w-md bg-surface p-6 rounded-t-[32px] shadow-2xl z-[260] flex flex-col gap-4 max-h-[85vh] overflow-hidden animate-slide-up pb-10">
            <div className="flex justify-between items-center pb-3 border-b border-surface-variant/30 shrink-0">
              <h3 className="text-base font-extrabold text-on-background flex items-center gap-2">
                📦 我的订单历史
              </h3>
              <button onClick={() => setActiveDrawer(null)} className="p-1 hover:bg-surface-container-high rounded-full"><X size={18} /></button>
            </div>
            
            {/* Tabs */}
            <div className="flex overflow-x-auto gap-2 pb-2 shrink-0 hide-scrollbar">
              {['all', '待付款', '待发货', '待收货', '已完成', '售后'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveOrderTab(tab)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                    activeOrderTab === tab ? 'bg-primary text-on-primary' : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  {tab === 'all' ? '全部' : tab}
                </button>
              ))}
            </div>

            {/* Orders list */}
            <div className="flex flex-col gap-3 overflow-y-auto pr-1 pb-4">
              {filteredOrders.length > 0 ? filteredOrders.map(order => (
                <div key={order.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-50 flex flex-col gap-3">
                  {/* Card Header: Shop & Status */}
                  <div className="flex justify-between items-center pb-2 border-b border-gray-50">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 bg-[#ff4b5c] rounded flex items-center justify-center text-white text-[10px] font-bold">M</div>
                      <span className="text-sm font-bold text-gray-800">Modern Pet 官方旗舰店</span>
                      <ChevronRight size={14} className="text-gray-400" />
                    </div>
                    <span className={`text-xs font-bold ${order.tab === '已完成' || order.tab === '售后' ? "text-gray-500" : "text-[#ff4b5c]"}`}>
                      {order.status}
                    </span>
                  </div>
                  
                  {/* Items list */}
                  <div className="flex flex-col gap-3">
                    {order.items && order.items.length > 0 ? (
                      order.items.map((item: any, idx: number) => (
                        <div key={idx} className="flex gap-3">
                          <img src={item.image} className="w-16 h-16 rounded-xl object-cover shrink-0 bg-gray-50 border border-gray-100" />
                          <div className="flex flex-col flex-1">
                            <span className="text-xs font-bold text-gray-800 line-clamp-2">{item.name}</span>
                            <span className="text-[10px] text-gray-400 mt-1 bg-gray-50 self-start px-1.5 py-0.5 rounded">规格: 默认装</span>
                            <div className="flex justify-between items-center mt-auto">
                              <span className="text-xs font-bold text-gray-800">¥{item.price ? item.price.toFixed(2) : ((order.total || 0) / Math.max(1, order.quantity || 1)).toFixed(2)}</span>
                              <span className="text-xs text-gray-400">x{item.quantity}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="flex gap-3">
                        <img src={order.image} className="w-16 h-16 rounded-xl object-cover shrink-0 bg-gray-50 border border-gray-100" />
                        <div className="flex flex-col flex-1">
                          <span className="text-xs font-bold text-gray-800 line-clamp-2">{order.name}</span>
                          <div className="flex justify-between items-center mt-auto">
                            <span className="text-xs font-bold text-gray-800">¥{((order.total || 0) / Math.max(1, order.quantity || 1)).toFixed(2)}</span>
                            <span className="text-xs text-gray-400">x{order.quantity}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Total calculation */}
                  <div className="flex justify-end items-center text-xs text-gray-600 gap-1 pt-2">
                    共 {order.quantity} 件商品 实付款
                    <span className="text-sm font-bold text-gray-800">¥{(order.total || 0).toFixed(2)}</span>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex justify-end items-center gap-2 pt-3 border-t border-gray-50">
                    {order.tab === '待付款' && (
                      <>
                        <button onClick={() => {
                          updateOrderStatus(order.id, '售后', '交易关闭', '已取消');
                          showToast('取消订单成功');
                        }} className="px-4 py-1.5 rounded-full border border-gray-200 text-gray-600 text-xs font-bold active:bg-gray-50 transition-colors">取消订单</button>
                        <button onClick={() => {
                          setActiveDrawer(null);
                          navigate('/payment', { state: { orderId: order.id } });
                        }} className="px-4 py-1.5 rounded-full border border-[#ff4b5c] text-[#ff4b5c] text-xs font-bold active:bg-[#ff4b5c]/5 transition-colors">立即付款</button>
                      </>
                    )}
                    {order.tab === '待发货' && (
                      <>
                        <button onClick={() => showToast('已提醒商家尽快发货')} className="px-4 py-1.5 rounded-full border border-gray-200 text-gray-600 text-xs font-bold active:bg-gray-50 transition-colors">提醒发货</button>
                      </>
                    )}
                    {order.tab === '待收货' && (
                      <>
                        <button onClick={() => showToast('物流信息: 顺丰速运 派送中')} className="px-4 py-1.5 rounded-full border border-gray-200 text-gray-600 text-xs font-bold active:bg-gray-50 transition-colors">查看物流</button>
                        <button onClick={() => {
                          updateOrderStatus(order.id, '已完成', '交易成功', '包裹已签收');
                          showToast('确认收货成功');
                        }} className="px-4 py-1.5 rounded-full border border-[#ff4b5c] text-[#ff4b5c] text-xs font-bold active:bg-[#ff4b5c]/5 transition-colors">确认收货</button>
                      </>
                    )}
                    {(order.tab === '已完成' || order.tab === '售后') && (
                      <>
                        <button onClick={() => {
                          deleteOrder(order.id);
                          showToast('订单已删除');
                        }} className="px-4 py-1.5 rounded-full border border-gray-200 text-gray-600 text-xs font-bold active:bg-gray-50 transition-colors">删除订单</button>
                        {order.tab === '已完成' && (
                          <button onClick={() => {
                            setEvaluatingOrder(order);
                            setEvaluationStars(5);
                            setEvaluationComment('');
                          }} className="px-4 py-1.5 rounded-full border border-[#ff4b5c] text-[#ff4b5c] text-xs font-bold active:bg-[#ff4b5c]/5 transition-colors">追加评价</button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-24 h-24 mb-4 bg-gray-50 rounded-full flex items-center justify-center">
                    <Package size={40} className="text-gray-300" />
                  </div>
                  <span className="text-sm font-bold text-gray-800">您还没有相关的订单</span>
                  <span className="text-xs text-gray-400 mt-1">去逛逛挑点喜欢的商品吧</span>
                  <button onClick={() => { setActiveDrawer(null); navigate('/'); }} className="mt-5 px-6 py-2 rounded-full border border-gray-200 text-gray-600 text-xs font-bold hover:bg-gray-50">
                    去逛逛
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. ADDRESSES DRAWER */}
      {activeDrawer === 'addresses' && (
        <div className="fixed inset-0 z-[250] flex items-end justify-center">
          <div className="fixed inset-0 bg-black/65 backdrop-blur-xs" onClick={() => { setActiveDrawer(null); setIsAddingAddress(false); }} />
          <div className="relative w-full max-w-md bg-surface p-6 rounded-t-[32px] shadow-2xl z-[260] flex flex-col gap-4 max-h-[85vh] overflow-y-auto animate-slide-up pb-10">
            <div className="flex justify-between items-center pb-3 border-b border-surface-variant/30">
              <h3 className="text-base font-extrabold text-on-background flex items-center gap-2">
                📍 我的收货地址
              </h3>
              <button onClick={() => { setActiveDrawer(null); setIsAddingAddress(false); }} className="p-1 hover:bg-surface-container-high rounded-full"><X size={18} /></button>
            </div>
            
            <div className="flex flex-col gap-3">
              {!isAddingAddress ? (
                <>
                  {addresses.map(addr => (
                    <div key={addr.id} className={`border p-4 rounded-2xl relative transition-colors ${addr.isDefault ? 'border-primary/40 bg-primary/5' : 'border-surface-variant/30 bg-surface-container-lowest hover:bg-surface-container-low'}`}>
                      {addr.isDefault && <span className="absolute top-3 right-3 text-[10px] bg-primary text-on-primary px-2 py-0.5 rounded-full font-bold">默认地址</span>}
                      <p className="text-xs font-bold text-on-surface">{addr.name}  {addr.phone}</p>
                      <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed pr-12">{addr.location}</p>
                      
                      <div className="flex justify-end gap-3 mt-3 pt-3 border-t border-surface-variant/20">
                        {!addr.isDefault && (
                          <button onClick={() => handleSetDefaultAddress(addr.id)} className="text-[11px] text-on-surface-variant hover:text-primary font-bold transition-colors">
                            设为默认
                          </button>
                        )}
                        <button onClick={() => handleDeleteAddress(addr.id)} className="text-[11px] text-error hover:text-error/80 font-bold transition-colors">
                          删除
                        </button>
                      </div>
                    </div>
                  ))}

                  <button 
                    onClick={() => setIsAddingAddress(true)} 
                    className="w-full py-3.5 mt-2 rounded-xl border border-dashed border-primary text-primary font-bold text-xs hover:bg-primary/5 transition-all flex items-center justify-center gap-2"
                  >
                    <Plus size={16} /> 添加新的收货地址
                  </button>
                </>
              ) : (
                <form onSubmit={handleAddAddress} className="flex flex-col gap-3 bg-surface-container-low p-4 rounded-2xl border border-surface-variant/20">
                  <span className="text-[11px] font-bold text-on-surface mb-1">新增地址信息</span>
                  <input 
                    type="text" 
                    value={newAddrName}
                    onChange={(e) => setNewAddrName(e.target.value)}
                    placeholder="收货人姓名" 
                    className="bg-surface border border-surface-variant/30 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-primary"
                  />
                  <input 
                    type="tel" 
                    value={newAddrPhone}
                    onChange={(e) => setNewAddrPhone(e.target.value)}
                    placeholder="手机号码" 
                    className="bg-surface border border-surface-variant/30 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-primary"
                  />
                  <textarea 
                    value={newAddrLocation}
                    onChange={(e) => setNewAddrLocation(e.target.value)}
                    placeholder="详细地址 (省市区/街道/门牌号)" 
                    rows={2}
                    className="bg-surface border border-surface-variant/30 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-primary resize-none"
                  />
                  <div className="flex gap-2 mt-2">
                    <button 
                      type="button"
                      onClick={() => setIsAddingAddress(false)}
                      className="flex-1 py-2.5 rounded-xl bg-surface-container-highest text-on-surface font-bold text-xs hover:opacity-90 transition-all"
                    >
                      取消
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 py-2.5 rounded-xl bg-primary text-on-primary font-bold text-xs hover:opacity-90 transition-all"
                    >
                      保存地址
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. PETS DRAWER */}
      {activeDrawer === 'pets' && (
        <div className="fixed inset-0 z-[250] flex items-end justify-center">
          <div className="fixed inset-0 bg-black/65 backdrop-blur-xs" onClick={() => setActiveDrawer(null)} />
          <div className="relative w-full max-w-md bg-surface p-6 rounded-t-[32px] shadow-2xl z-[260] flex flex-col gap-4 max-h-[85vh] overflow-y-auto animate-slide-up pb-10">
            <div className="flex justify-between items-center pb-3 border-b border-surface-variant/30">
              <h3 className="text-base font-extrabold text-on-background flex items-center gap-2">
                🐾 爱宠档案管理
              </h3>
              <button onClick={() => setActiveDrawer(null)} className="p-1 hover:bg-surface-container-high rounded-full"><X size={18} /></button>
            </div>
            
            {/* Reactive Pets List */}
            <div className="flex flex-col gap-3">
              {petsList.map((pet) => (
                <div key={pet.id} className="bg-surface-container-low p-4 rounded-2xl border border-surface-variant/20 flex flex-col gap-3 relative group">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-lg">
                        {pet.suffix}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-on-surface flex items-center gap-1.5">
                          {pet.name} <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface-container-high font-medium">{pet.gender}</span>
                        </span>
                        <span className="text-[10px] text-on-surface-variant mt-0.5">
                          品种: {pet.type} • 年龄: {calculateAge(pet.birthDate)} • 体重: {pet.weight}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => startEditPet(pet)}
                        className="p-1.5 bg-error/5 border border-error text-error rounded-md transition-colors"
                        title="编辑档案"
                      >
                        <Settings size={14} />
                      </button>
                      <button 
                        onClick={() => handleDeletePet(pet.id, pet.name)}
                        className="p-1.5 hover:bg-error/10 text-error rounded-full transition-colors"
                        title="移除档案"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Add / Edit Form */}
            <form onSubmit={editingPetId ? handleSavePet : handleAddPet} className="mt-4 border-t border-surface-variant/25 pt-4 flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wide">
                  {editingPetId ? '编辑宠物档案' : '添加新宠物档案'}
                </span>
                {editingPetId && (
                  <button type="button" onClick={cancelEditPet} className="text-[10px] text-primary font-bold">
                    取消编辑
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input 
                  type="text" 
                  value={newPetName}
                  onChange={(e) => setNewPetName(e.target.value)}
                  placeholder="宠物小名 (如: 贝贝)" 
                  className="bg-surface-container-low border border-surface-variant/30 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-primary"
                />
                <select 
                  value={newPetType}
                  onChange={(e) => setNewPetType(e.target.value)}
                  className="bg-surface-container-low border border-surface-variant/30 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-primary"
                >
                  <option value="柯基犬">柯基犬 🐶</option>
                  <option value="金毛寻回犬">金毛 🦮</option>
                  <option value="暹罗猫">暹罗猫 🐱</option>
                  <option value="柴犬">柴犬 🐕</option>
                  <option value="布偶猫">布偶猫 🐈</option>
                  <option value="其它神奇宠物">其它 🐾</option>
                </select>
                <div className="relative flex items-center">
                  <input 
                    type="date" 
                    value={newPetBirthDate}
                    onChange={(e) => setNewPetBirthDate(e.target.value)}
                    className="w-full bg-surface-container-low border border-surface-variant/30 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-primary"
                    title="选择出生日期"
                  />
                </div>
                <input 
                  type="text" 
                  value={newPetWeight}
                  onChange={(e) => setNewPetWeight(e.target.value)}
                  placeholder="体重 (如: 5.0 kg)" 
                  className="bg-surface-container-low border border-surface-variant/30 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-primary"
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-primary text-on-primary font-bold rounded-xl text-xs py-3 mt-1 hover:opacity-90 transition-all flex items-center justify-center gap-1.5"
              >
                {editingPetId ? <CheckCircle2 size={16} /> : <Plus size={16} />} 
                {editingPetId ? '保存档案' : '确认添加'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. HELP DRAWER */}
      {activeDrawer === 'help' && (
        <div className="fixed inset-0 z-[250] flex items-end justify-center">
          <div className="fixed inset-0 bg-black/65 backdrop-blur-xs" onClick={() => setActiveDrawer(null)} />
          <div className="relative w-full max-w-md bg-surface p-6 rounded-t-[32px] shadow-2xl z-[260] flex flex-col gap-4 max-h-[85vh] overflow-y-auto animate-slide-up pb-10">
            <div className="flex justify-between items-center pb-3 border-b border-surface-variant/30">
              <h3 className="text-base font-extrabold text-on-background flex items-center gap-2">
                💡 常见问题与客服
              </h3>
              <button onClick={() => setActiveDrawer(null)} className="p-1 hover:bg-surface-container-high rounded-full"><X size={18} /></button>
            </div>
            
            <div className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1 bg-surface-container-low p-4 rounded-2xl border border-surface-variant/20">
                <h4 className="text-xs font-bold text-on-surface">Q：零食是如何进行物流配送的？</h4>
                <p className="text-[11px] text-on-surface-variant mt-1 leading-relaxed">A：为了确保冻干与汤羹类食品的新鲜度，我们全场采用顺丰冷链包邮，部分偏远地区除外，通常下单后 24 小时内发出。</p>
              </div>

              <div className="flex flex-col gap-1 bg-surface-container-low p-4 rounded-2xl border border-surface-variant/20">
                <h4 className="text-xs font-bold text-on-surface">Q：宠物不喜欢吃支持退换货吗？</h4>
                <p className="text-[11px] text-on-surface-variant mt-1 leading-relaxed">A：我们特别推出了“不爱吃包退服务”，凡是带有对应标识的整件零食，在未拆封前提下，支持 7 天无理由退货换新。</p>
              </div>

              <div className="flex flex-col gap-1 bg-surface-container-low p-4 rounded-2xl border border-surface-variant/20">
                <h4 className="text-xs font-bold text-on-surface">Q：如何确认食材的安全性？</h4>
                <p className="text-[11px] text-on-surface-variant mt-1 leading-relaxed">A：我们承诺 100% 纯天然、零添加。所有肉源可溯，经过多重质检认证，您可以点击产品档案内的成分表查看对应兽医机构报告。</p>
              </div>

              <button 
                onClick={() => showToast('💬 正在为您排队分配金牌客服，请保持网络连接...')} 
                className="w-full py-3.5 rounded-xl bg-primary text-on-primary font-bold text-xs hover:opacity-90 transition-all flex items-center justify-center gap-2"
              >
                <Headset size={16} /> 呼叫 24h 在线人工客服
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. PERSONAL PROFILE DRAWER (SETTINGS) */}
      {activeDrawer === 'settings' && (
        <div className="fixed inset-0 z-[250] flex items-end justify-center">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-black/65 backdrop-blur-xs" onClick={() => setActiveDrawer(null)} />
          
          {/* Bottom Sheet Body */}
          <div className="relative w-full max-w-md bg-[#F8F9FB] rounded-t-[32px] shadow-2xl z-[260] flex flex-col max-h-[90vh] overflow-hidden animate-slide-up pb-8">
            
            {/* Header: Styled Pink/Coral as in mockup */}
            <div className="bg-[#ffd2d6] px-5 py-4 flex items-center justify-between shrink-0 select-none relative">
              <button 
                onClick={() => setActiveDrawer(null)} 
                className="w-8 h-8 flex items-center justify-center active:scale-95 transition-transform text-gray-800 hover:bg-black/5 rounded-full"
              >
                <ChevronLeft size={20} />
              </button>
              <h3 className="text-[16px] font-extrabold text-gray-800">
                个人资料
              </h3>
              {/* Mock Applet Controls in mockup */}
              <div className="bg-white/70 backdrop-blur-md rounded-full px-3 py-1 flex items-center gap-2 border border-black/5 scale-90">
                <MoreHorizontal size={14} className="text-gray-700" />
                <span className="text-gray-300">|</span>
                <div className="w-3.5 h-3.5 rounded-full border-2 border-gray-700 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-gray-700 rounded-full" />
                </div>
              </div>
            </div>

            {/* List Body */}
            <div className="flex-1 overflow-y-auto flex flex-col bg-white">
              {/* ID row */}
              <div className="flex justify-between items-center px-5 py-4 border-b border-gray-100 text-sm">
                <span className="text-gray-700 font-medium">ID</span>
                <span className="text-gray-400 font-mono text-[13px]">{myProfile.id}</span>
              </div>

              {/* Avatar row */}
              <div 
                onClick={() => {
                  setEditingProfileField('avatar');
                  setTempEditValue(myProfile.avatar);
                }}
                className="flex justify-between items-center px-5 py-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 active:bg-gray-100 transition-colors"
              >
                <span className="text-gray-700 font-medium">头像</span>
                <div className="flex items-center gap-2">
                  <img src={myProfile.avatar} alt="Avatar" className="w-10 h-10 rounded-full object-cover border border-gray-100 shadow-xs" />
                  <ChevronRight size={16} className="text-gray-300" />
                </div>
              </div>

              {/* Nickname row */}
              <div 
                onClick={() => {
                  setEditingProfileField('nickname');
                  setTempEditValue(myProfile.nickname);
                }}
                className="flex justify-between items-center px-5 py-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 active:bg-gray-100 transition-colors text-sm"
              >
                <span className="text-gray-700 font-medium">昵称</span>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600 font-medium">{myProfile.nickname}</span>
                  <ChevronRight size={16} className="text-gray-300" />
                </div>
              </div>

              {/* Name row */}
              <div 
                onClick={() => {
                  setEditingProfileField('realName');
                  setTempEditValue(myProfile.realName);
                }}
                className="flex justify-between items-center px-5 py-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 active:bg-gray-100 transition-colors text-sm"
              >
                <span className="text-gray-700 font-medium">姓名</span>
                <div className="flex items-center gap-2">
                  <span className={myProfile.realName ? "text-gray-600 font-medium" : "text-gray-300 font-medium"}>
                    {myProfile.realName || '请输入姓名'}
                  </span>
                  <ChevronRight size={16} className="text-gray-300" />
                </div>
              </div>

              {/* Gender row */}
              <div 
                onClick={() => {
                  setEditingProfileField('gender');
                  setTempEditValue(myProfile.gender);
                }}
                className="flex justify-between items-center px-5 py-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 active:bg-gray-100 transition-colors text-sm"
              >
                <span className="text-gray-700 font-medium">性别</span>
                <div className="flex items-center gap-2">
                  <span className={myProfile.gender ? "text-gray-600 font-medium" : "text-gray-300 font-medium"}>
                    {myProfile.gender || '请选择'}
                  </span>
                  <ChevronRight size={16} className="text-gray-300" />
                </div>
              </div>

              {/* Gray spacing block before Birth Date */}
              <div className="h-2.5 bg-[#F8F9FB] border-y border-gray-100" />

              {/* Birth Date row */}
              <div 
                onClick={() => {
                  setEditingProfileField('birthDate');
                  setTempEditValue(myProfile.birthDate);
                }}
                className="flex justify-between items-center px-5 py-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 active:bg-gray-100 transition-colors text-sm"
              >
                <span className="text-gray-700 font-medium">出生日期</span>
                <div className="flex items-center gap-2">
                  <span className={myProfile.birthDate ? "text-gray-600 font-medium" : "text-gray-300 font-medium"}>
                    {myProfile.birthDate || '请选择'}
                  </span>
                  <ChevronRight size={16} className="text-gray-300" />
                </div>
              </div>

              {/* Gray spacing block before Phone */}
              <div className="h-2.5 bg-[#F8F9FB] border-y border-gray-100" />

              {/* Bound Phone row */}
              <div 
                onClick={() => {
                  setEditingProfileField('phone');
                  setTempEditValue(myProfile.phone);
                }}
                className="flex justify-between items-center px-5 py-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 active:bg-gray-100 transition-colors text-sm"
              >
                <span className="text-gray-700 font-medium">绑定手机号</span>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600 font-medium font-mono">{myProfile.phone}</span>
                  <ChevronRight size={16} className="text-gray-300" />
                </div>
              </div>

              {/* Soft spacer & Logout button area */}
              <div className="flex-grow min-h-[40px] bg-[#F8F9FB]" />
              
              <div className="p-4 bg-[#F8F9FB]">
                <button
                  onClick={() => {
                    setActiveDrawer(null);
                    localStorage.removeItem('user_id');
                    showToast('👋 您已成功退出登录');
                    setTimeout(() => navigate('/login'), 800);
                  }}
                  className="w-full py-3.5 bg-white border border-gray-100 hover:bg-gray-50 active:bg-gray-100 transition-all rounded-xl text-[#ff4b5c] font-bold text-sm flex items-center justify-center gap-2 shadow-xs"
                >
                  <X size={16} />
                  退出登录
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PROFILE FIELD EDIT DIALOG */}
      {editingProfileField && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center px-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setEditingProfileField(null)} />
          
          <div className="relative bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl z-[310] flex flex-col gap-4 animate-fade-in">
            <h4 className="text-sm font-extrabold text-gray-800">
              修改{editingProfileField === 'nickname' ? '昵称' : 
                   editingProfileField === 'realName' ? '姓名' : 
                   editingProfileField === 'gender' ? '性别' : 
                   editingProfileField === 'birthDate' ? '出生日期' : 
                   editingProfileField === 'phone' ? '绑定手机号' : '头像'}
            </h4>
            
            {editingProfileField === 'avatar' ? (
              <div className="grid grid-cols-4 gap-3 py-2">
                {[
                  'https://lh3.googleusercontent.com/aida-public/AB6AXuAc-PXPfELrSbHQul8qh6qp9yrovq7lV_D2dmDOYsmGUP_-Ux9KT5hW4RL6XO1q866r-PKEhsyonUXsINMS9JHPhS9LflSthTv0--y5E7KF_C95yxN5rO9aWhrC96D3LnLvJRJubzFQtiW-o56034U8t81Srk_BZ5DhYUQ6bcxn65uzEcOHHMMjegpFxr3761mYfw9QNZRMXuEqQ0wMWEYWFCAPGUGZwmzfBeXDyhb4isIvpiZ7Iv2xsfMC9Fn47m5O33f01vz0CKBK',
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80',
                  'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80',
                  'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80'
                ].map((avatarUrl, i) => (
                  <button
                    key={i}
                    onClick={() => setTempEditValue(avatarUrl)}
                    className={`relative w-14 h-14 rounded-full overflow-hidden border-2 transition-all ${
                      tempEditValue === avatarUrl ? 'border-[#ff4b5c] scale-105' : 'border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <img src={avatarUrl} alt="Avatar option" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            ) : editingProfileField === 'gender' ? (
              <div className="flex gap-2 py-2">
                {['男', '女', '保密'].map((genderOption) => (
                  <button
                    key={genderOption}
                    onClick={() => setTempEditValue(genderOption)}
                    type="button"
                    className={`flex-1 py-2.5 rounded-xl border font-bold text-xs transition-colors ${
                      tempEditValue === genderOption 
                        ? 'border-[#ff4b5c] bg-[#ff4b5c]/5 text-[#ff4b5c]' 
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {genderOption}
                  </button>
                ))}
              </div>
            ) : editingProfileField === 'birthDate' ? (
              <input 
                type="date"
                value={tempEditValue}
                onChange={(e) => setTempEditValue(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-[#ff4b5c] font-medium"
              />
            ) : (
              <input 
                type="text"
                value={tempEditValue}
                onChange={(e) => setTempEditValue(e.target.value)}
                placeholder={editingProfileField === 'realName' ? '请输入真实姓名' : '请输入新内容'}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-[#ff4b5c] font-medium"
              />
            )}

            <div className="flex gap-2.5 mt-3">
              <button
                type="button"
                onClick={() => setEditingProfileField(null)}
                className="flex-1 py-2.5 rounded-xl bg-gray-100 text-gray-600 font-bold text-xs hover:bg-gray-200 transition-colors"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  const newProfile = {
                    ...myProfile,
                    [editingProfileField as string]: tempEditValue
                  };
                  setMyProfile(newProfile);
                  setEditingProfileField(null);
                  
                  const userId = localStorage.getItem('user_id');
                  if (!userId) {
                    navigate('/login');
                    return;
                  }
                  
                  // Sync with backend
                  fetch('/api/profile', {
                    method: 'PUT',
                    headers: { 
                      'Content-Type': 'application/json',
                      'Authorization': userId 
                    },
                    body: JSON.stringify({
                      name: newProfile.nickname,
                      avatar: newProfile.avatar,
                      phone: newProfile.phone
                    })
                  }).catch(console.error);

                  showToast('✨ 修改已保存');
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#ff4b5c] text-white font-bold text-xs hover:opacity-90 transition-opacity"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
      {/* 6. FAVORITES DRAWER */}
      {activeDrawer === 'favorites' && (
        <div className="fixed inset-0 z-[250] flex items-end justify-center">
          <div className="fixed inset-0 bg-black/65 backdrop-blur-xs" onClick={() => setActiveDrawer(null)} />
          <div className="relative w-full max-w-md bg-surface p-6 rounded-t-[32px] shadow-2xl z-[260] flex flex-col gap-4 max-h-[85vh] overflow-hidden animate-slide-up pb-10">
            <div className="flex justify-between items-center pb-3 border-b border-surface-variant/30 shrink-0">
              <h3 className="text-base font-extrabold text-on-background flex items-center gap-2">
                ❤️ 我的收藏夹
              </h3>
              <button onClick={() => setActiveDrawer(null)} className="p-1 hover:bg-surface-container-high rounded-full"><X size={18} /></button>
            </div>
            
            <div className="flex flex-col gap-3 overflow-y-auto pr-1 pb-4">
              {favoriteProducts.length > 0 ? favoriteProducts.map(product => (
                <div key={product.id} className="bg-surface-container-low p-4 rounded-2xl border border-surface-variant/20 flex flex-col gap-2.5">
                  <div className="flex items-center gap-3">
                    <img src={product.image} alt={product.name} className="w-16 h-16 rounded-lg object-cover bg-surface-container" />
                    <div className="flex flex-col flex-grow">
                      <span className="text-sm font-bold text-on-surface">{product.name}</span>
                      <span className="text-xs text-on-surface-variant mt-0.5">{product.price}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-1">
                    <button 
                      onClick={() => {
                        toggleFavorite(product.id);
                        showToast(`💔 取消收藏: ${product.name}`);
                      }} 
                      className="flex-1 py-2 rounded-xl border border-surface-variant/30 hover:bg-surface-container-highest text-on-surface text-xs font-bold transition-all"
                    >
                      取消收藏
                    </button>
                    <button 
                      onClick={() => {
                        navigate(`/product/${product.id}`, { state: { openSpec: true } });
                      }} 
                      className="flex-1 py-2 rounded-xl bg-primary hover:opacity-90 text-on-primary text-xs font-bold transition-all flex items-center justify-center gap-1"
                    >
                      <ShoppingCart size={14} /> 选规格
                    </button>
                  </div>
                </div>
              )) : (
                <div className="flex flex-col items-center justify-center py-10 text-center text-on-surface-variant">
                  <Heart size={32} className="opacity-20 mb-2" />
                  <span className="text-xs font-bold">您还没有收藏任何商品</span>
                  <span className="text-[10px] mt-1">快去商城逛逛吧</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 7. PAYMENT DRAWER */}
      {paymentOrder && (
        <div className="fixed inset-0 z-[300] flex items-end justify-center">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300" onClick={() => !isProcessingPayment && !isPaymentSuccess && setPaymentOrder(null)} />
          <div className="relative w-full max-w-md bg-surface p-6 rounded-t-[32px] shadow-2xl z-[310] flex flex-col gap-5 max-h-[85vh] overflow-y-auto border-t border-surface-variant/30 animate-slide-up pb-10">
            {isPaymentSuccess ? (
              /* Success State */
              <div className="flex flex-col items-center justify-center py-12 text-center animate-fade-in">
                <CheckCircle2 size={56} className="text-secondary mb-4 animate-bounce" />
                <h3 className="text-lg font-extrabold text-on-surface">支付成功 🐾</h3>
                <p className="text-xs text-on-surface-variant mt-2 max-w-xs leading-relaxed">
                  您的款项 $ {paymentOrder.total.toFixed(2)} 已支付成功！<br />
                  我们正极速打包您的春季有机美味零食，将第一时间发货。
                </p>
                <div className="mt-6 flex flex-col items-center gap-1">
                  <span className="text-[10px] text-primary font-bold">小店春季特惠 • 全程顺丰冷链包邮</span>
                </div>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center pb-2 border-b border-surface-variant/30">
                  <h3 className="font-headline-md text-base font-extrabold text-on-background flex items-center gap-2">
                    <ShoppingBag size={18} className="text-primary" /> 确认订单
                  </h3>
                  {!isProcessingPayment && (
                    <button onClick={() => setPaymentOrder(null)} className="p-1 hover:bg-surface-container-high rounded-full transition-colors"><X size={18} /></button>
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
                    <div className="flex justify-between items-center bg-surface-container-lowest/80 p-2 rounded-xl text-xs border border-surface-variant/10">
                      <div className="flex items-center gap-2">
                        <img src={paymentOrder.image} alt={paymentOrder.name} className="w-8 h-8 rounded-lg object-cover" />
                        <div className="flex flex-col">
                          <span className="font-semibold line-clamp-1">{paymentOrder.name}</span>
                          <span className="text-[10px] text-on-surface-variant">x {paymentOrder.quantity}</span>
                        </div>
                      </div>
                      <span className="font-bold text-primary">${paymentOrder.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Payment Selection Block */}
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">选择支付方式</span>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={isProcessingPayment}
                      onClick={() => setPaymentMethod('wechat')}
                      className={`p-3 rounded-xl border flex items-center justify-center gap-2 transition-all cursor-pointer ${paymentMethod === 'wechat' ? 'border-primary bg-primary/5 font-bold text-primary' : 'border-outline-variant bg-surface-container-lowest text-on-surface'}`}
                    >
                      <span className="text-emerald-500 font-bold text-sm">微信支付</span>
                    </button>
                    <button
                      type="button"
                      disabled={isProcessingPayment}
                      onClick={() => setPaymentMethod('alipay')}
                      className={`p-3 rounded-xl border flex items-center justify-center gap-2 transition-all cursor-pointer ${paymentMethod === 'alipay' ? 'border-primary bg-primary/5 font-bold text-primary' : 'border-outline-variant bg-surface-container-lowest text-on-surface'}`}
                    >
                      <span className="text-sky-500 font-bold text-sm">支付宝</span>
                    </button>
                  </div>
                </div>

                {/* Pricing Summary Breakdown */}
                <div className="bg-surface-container-low p-4 rounded-2xl flex flex-col gap-2 text-xs border border-surface-variant/20">
                  <div className="flex justify-between text-on-surface-variant">
                    <span>商品小计</span>
                    <span>${(paymentOrder.total / 1.08).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-on-surface-variant">
                    <span>估算税费</span>
                    <span>${(paymentOrder.total - (paymentOrder.total / 1.08)).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-on-surface-variant font-bold">
                    <span>实付总计</span>
                    <span className="text-primary text-sm">${paymentOrder.total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Confirm Pay Button */}
                <button 
                  disabled={isProcessingPayment}
                  onClick={() => {
                    setIsProcessingPayment(true);
                    setTimeout(() => {
                      setIsProcessingPayment(false);
                      setIsPaymentSuccess(true);
                      
                      setTimeout(() => {
                        updateOrderStatus(paymentOrder.id, '待发货', '待发货', '商家准备发货中...');
                        setPaymentOrder(null);
                        setIsPaymentSuccess(false);
                        setActiveOrderTab('待发货');
                        setActiveDrawer('orders'); // Open the orders drawer to see the change
                        showToast('🎉 支付成功！已为您打包派送');
                      }, 2500);
                    }, 1500);
                  }} 
                  className="w-full py-4.5 bg-primary text-on-primary font-bold rounded-xl text-xs shadow-md hover:opacity-95 transition-all flex items-center justify-center gap-2 active:scale-98 cursor-pointer disabled:opacity-60"
                >
                  {isProcessingPayment ? (
                    <>
                      <RefreshCw className="animate-spin text-on-primary shrink-0" size={16} />
                      安全支付中，请稍候...
                    </>
                  ) : (
                    `确认支付 $${paymentOrder.total.toFixed(2)}`
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* 8. EVALUATION MODAL */}
      {evaluatingOrder && (
        <div className="fixed inset-0 z-[350] flex items-center justify-center px-4 animate-fade-in">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setEvaluatingOrder(null)} />
          
          {/* Dialog Container */}
          <div className="relative bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl z-[360] flex flex-col gap-4 animate-scale-up">
            <div className="flex justify-between items-center pb-2 border-b border-gray-100">
              <h4 className="text-sm font-extrabold text-gray-800 flex items-center gap-1">
                ⭐ 发表评价
              </h4>
              <button 
                onClick={() => setEvaluatingOrder(null)} 
                className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            
            {/* Product short info */}
            <div className="flex items-center gap-3 bg-gray-50 p-2.5 rounded-2xl">
              <img src={evaluatingOrder.image} alt={evaluatingOrder.name} className="w-11 h-11 rounded-lg object-cover bg-white border border-gray-100" />
              <div className="flex flex-col flex-1 min-w-0">
                <span className="text-xs font-bold text-gray-800 truncate">{evaluatingOrder.name}</span>
                <span className="text-[10px] text-gray-400">实付：${evaluatingOrder.total.toFixed(2)}</span>
              </div>
            </div>

            {/* Stars Selector */}
            <div className="flex flex-col items-center gap-2 py-2">
              <span className="text-xs text-gray-500 font-medium">为商品打分</span>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setEvaluationStars(star)}
                    className="p-1 active:scale-95 transition-transform cursor-pointer"
                  >
                    <Star
                      size={28}
                      className={star <= evaluationStars ? "fill-yellow-400 text-yellow-400" : "text-gray-200"}
                    />
                  </button>
                ))}
              </div>
              <span className="text-[11px] font-bold text-yellow-500 mt-1">
                {evaluationStars === 5 ? '极好 (五星爆表好评)' :
                 evaluationStars === 4 ? '优秀 (非常满意)' :
                 evaluationStars === 3 ? '一般 (符合预期)' :
                 evaluationStars === 2 ? '较差 (有待改进)' : '极差 (体验不好)'}
              </span>
            </div>

            {/* Review Comment Textarea */}
            <div className="flex flex-col gap-1">
              <span className="text-[11px] text-gray-500 font-medium">写下您的评价 (选填)</span>
              <textarea
                value={evaluationComment}
                onChange={(e) => setEvaluationComment(e.target.value)}
                placeholder="宝贝是否满足您的期待？分享您的使用体验或爱宠的喜好吧，对大家很有帮助哦..."
                rows={3}
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 text-xs focus:outline-none focus:border-[#ff4b5c] font-medium resize-none placeholder:text-gray-300 leading-relaxed"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2.5 mt-2">
              <button
                type="button"
                onClick={() => setEvaluatingOrder(null)}
                className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-600 font-bold text-xs hover:bg-gray-200 transition-colors"
              >
                取消
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    const userId = localStorage.getItem('user_id');
                    if (userId && evaluatingOrder?.items?.length) {
                      const productIds = evaluatingOrder.items.map((i: any) => i.id);
                      await fetch('/api/reviews', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'Authorization': userId },
                        body: JSON.stringify({ productIds, rating: evaluationStars, comment: evaluationComment })
                      });
                    }
                  } catch (e) {
                    console.error('Failed to submit review', e);
                  }
                  showToast(`✨ 感谢您的 ${evaluationStars} 星好评！已赠送 20 额外成长积分`);
                  addPoints(20);
                  setUserProfile((prev: any) => prev ? { ...prev, points: (prev.points || 0) + 20 } : prev);
                  setEvaluatingOrder(null);
                }}
                className="flex-1 py-3 rounded-xl bg-[#ff4b5c] text-white font-bold text-xs hover:opacity-90 transition-opacity"
              >
                提交评价
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
