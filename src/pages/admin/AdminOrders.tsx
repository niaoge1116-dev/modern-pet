import React, { useEffect, useState } from 'react';
import { Search, Filter, MoreHorizontal, CheckCircle2, Clock, Truck, RotateCcw } from 'lucide-react';

export default function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = () => {
      fetch('/api/admin/orders')
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setOrders(data);
          }
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    };

    fetchOrders();
    const interval = setInterval(fetchOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case '已完成': return <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold"><CheckCircle2 size={14} />已完成</span>;
      case '待付款': return <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-600 text-xs font-bold"><Clock size={14} />待付款</span>;
      case '待发货': return <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold"><Truck size={14} />待发货</span>;
      case '已发货': return <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold"><Truck size={14} />已发货</span>;
      case '售后': return <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-error/10 text-error text-xs font-bold"><RotateCcw size={14} />售后中</span>;
      default: return <span className="px-3 py-1 rounded-full bg-surface-container text-on-surface-variant text-xs font-bold">{status}</span>;
    }
  };

  const updateOrderStatus = async (orderId: string, newTab: string, newStatus: string, logistics: string = '') => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, tab: newTab, status: newStatus, logistics } : o));
    try {
      await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tab: newTab, status: newStatus, logistics })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const filteredOrders = Array.isArray(orders) ? orders.filter(o => 
    String(o.id || '').toLowerCase().includes(search.toLowerCase()) || 
    String(o.user || '').toLowerCase().includes(search.toLowerCase())
  ) : [];

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-on-surface">订单管理</h2>
          <p className="text-sm text-on-surface-variant mt-1">查看和管理所有的消费者订单</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50" size={18} />
            <input 
              type="text" 
              placeholder="搜索订单号 / 买家..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-surface-variant/30 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-sm"
            />
          </div>
          <button className="bg-white border border-surface-variant/30 text-on-surface-variant p-2 rounded-xl shadow-sm hover:text-primary hover:border-primary/50 transition-colors">
            <Filter size={20} />
          </button>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-3xl border border-surface-variant/20 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-lowest text-on-surface-variant text-xs font-bold uppercase tracking-wider border-b border-surface-variant/20">
                <th className="p-4 pl-6 whitespace-nowrap">订单号</th>
                <th className="p-4 whitespace-nowrap">买家</th>
                <th className="p-4 whitespace-nowrap">下单时间</th>
                <th className="p-4 whitespace-nowrap">状态</th>
                <th className="p-4 whitespace-nowrap text-right">金额</th>
                <th className="p-4 pr-6 whitespace-nowrap text-center">操作</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-on-surface-variant">加载中...</td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-on-surface-variant">没有找到对应的订单</td>
                </tr>
              ) : (
                filteredOrders.map((order, idx) => (
                  <tr key={idx} className="border-b border-surface-variant/10 hover:bg-surface-container-lowest transition-colors">
                    <td className="p-4 pl-6 font-medium text-sm text-on-surface whitespace-nowrap align-top">
                      {order.id}
                      <div className="text-xs text-on-surface-variant mt-0.5 font-normal">共 {order.items} 件商品</div>
                      {Array.isArray(order.itemList) && order.itemList.length > 0 && (
                        <div className="mt-2 flex flex-col gap-1 max-w-[200px]">
                          {order.itemList.map((item: any, i: number) => (
                            <div key={i} className="flex items-center gap-2 text-xs bg-surface-container-lowest p-1 rounded border border-surface-variant/20">
                              <img src={item?.image || ''} alt={item?.name || ''} className="w-6 h-6 rounded object-cover" />
                              <span className="truncate flex-1" title={item?.name || ''}>{item?.name || '未知商品'}</span>
                              <span className="text-on-surface-variant">x{item?.quantity || 1}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="p-4 text-sm text-on-surface whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                          {String(order.user || 'U').charAt(0)}
                        </div>
                        {order.user}
                      </div>
                    </td>
                    <td className="p-4 text-xs text-on-surface-variant whitespace-nowrap">{order.date}</td>
                    <td className="p-4 whitespace-nowrap">
                      {getStatusBadge(order.status)}
                    </td>
                    <td className="p-4 text-right text-sm font-bold text-on-surface whitespace-nowrap">
                      ¥{Number(order.total || 0).toFixed(2)}
                    </td>
                    <td className="p-4 pr-6 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-2">
                        {order.tab === '待发货' && (
                          <button 
                            onClick={() => updateOrderStatus(order.id, '待收货', '已发货', '物流信息: 顺丰速运 派送中')}
                            className="px-3 py-1.5 text-white bg-primary hover:bg-primary/90 rounded-lg text-xs font-bold transition-colors shadow-sm"
                          >
                            去发货
                          </button>
                        )}
                        {order.tab === '待付款' && (
                          <button 
                            onClick={() => updateOrderStatus(order.id, '售后', '交易关闭', '已被商家取消')}
                            className="px-3 py-1.5 text-error border border-error/30 hover:bg-error/5 rounded-lg text-xs font-bold transition-colors shadow-sm"
                          >
                            取消订单
                          </button>
                        )}
                        {order.tab === '待收货' && (
                          <button 
                            onClick={() => alert('已向买家发送催收提醒')}
                            className="px-3 py-1.5 text-primary border border-primary/30 hover:bg-primary/5 rounded-lg text-xs font-bold transition-colors shadow-sm"
                          >
                            提醒收货
                          </button>
                        )}
                        {order.tab === '售后' && order.status !== '已退款' && (
                          <button 
                            onClick={() => updateOrderStatus(order.id, '售后', '已退款', '商家已同意退款')}
                            className="px-3 py-1.5 text-white bg-error hover:bg-error/90 rounded-lg text-xs font-bold transition-colors shadow-sm"
                          >
                            同意退款
                          </button>
                        )}
                        <div className="relative">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenuId(activeMenuId === order.id ? null : order.id);
                            }}
                            className="p-1.5 text-on-surface-variant hover:text-primary bg-surface-container-lowest hover:bg-primary/10 rounded-lg transition-colors border border-surface-variant/20"
                          >
                            <MoreHorizontal size={16} />
                          </button>
                          
                          {activeMenuId === order.id && (
                            <>
                              <div className="fixed inset-0 z-40" onClick={(e) => { e.stopPropagation(); setActiveMenuId(null); }}></div>
                              <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-lg shadow-lg border border-surface-variant/20 py-1 z-50">
                              <button 
                                onClick={() => { alert('查看详情功能开发中'); setActiveMenuId(null); }}
                                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                              >
                                查看详情
                              </button>
                              <button 
                                onClick={() => { alert('联系买家功能开发中'); setActiveMenuId(null); }}
                                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                              >
                                联系买家
                              </button>
                              <button 
                                onClick={() => {
                                  if (confirm('确认删除该订单吗？')) {
                                    fetch(`/api/admin/orders/${order.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${localStorage.getItem('user_id')}` } })
                                      .then(() => {
                                        setOrders(orders.filter(o => o.id !== order.id));
                                      });
                                  }
                                  setActiveMenuId(null);
                                }}
                                className="w-full text-left px-4 py-2 text-sm text-error hover:bg-error/5 transition-colors"
                              >
                                删除订单
                              </button>
                            </div>
                            </>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination mock */}
        <div className="p-4 border-t border-surface-variant/20 flex justify-between items-center text-xs text-on-surface-variant">
          <span>显示第 1 至 10 项订单，共 {orders.length} 项</span>
          <div className="flex gap-1">
            <button className="px-3 py-1.5 border border-surface-variant/30 rounded-md hover:bg-surface-container transition-colors disabled:opacity-50" disabled>上一页</button>
            <button className="px-3 py-1.5 border border-surface-variant/30 rounded-md hover:bg-surface-container transition-colors disabled:opacity-50" disabled>下一页</button>
          </div>
        </div>
      </div>
    </div>
  );
}
