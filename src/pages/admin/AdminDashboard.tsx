import React, { useEffect, useState } from 'react';
import { DollarSign, ShoppingBag, Users, TrendingUp, TrendingDown, ArrowUpRight } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const statCards = [
    { 
      title: '今日总营业额', 
      value: `¥${Number(stats?.totalSales || 0).toLocaleString()}`, 
      icon: DollarSign, 
      trend: '+12.5%', 
      trendUp: true,
      color: 'bg-blue-50 text-blue-600',
      iconBg: 'bg-blue-100'
    },
    { 
      title: '今日订单数', 
      value: stats?.totalOrders || 0, 
      icon: ShoppingBag, 
      trend: '+5.2%', 
      trendUp: true,
      color: 'bg-emerald-50 text-emerald-600',
      iconBg: 'bg-emerald-100'
    },
    { 
      title: '活跃用户数', 
      value: stats?.activeUsers || 0, 
      icon: Users, 
      trend: '-2.1%', 
      trendUp: false,
      color: 'bg-purple-50 text-purple-600',
      iconBg: 'bg-purple-100'
    }
  ];

  const maxSales = stats?.recentSalesData ? Math.max(...stats.recentSalesData.map((d: any) => Number(d.sales || 0))) : 100;

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary to-error text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-center shadow-lg shadow-primary/20 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
        <div className="absolute right-20 -bottom-10 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
        
        <div className="relative z-10 text-center sm:text-left mb-4 sm:mb-0">
          <h2 className="text-2xl sm:text-3xl font-extrabold mb-2">欢迎回来，Super Admin 👋</h2>
          <p className="text-white/80 text-sm">这是您今日的商店运营数据摘要，继续保持优秀的业绩！</p>
        </div>
        <div className="relative z-10 flex gap-3">
          <button className="bg-white/20 hover:bg-white/30 backdrop-blur-md transition-colors text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2">
            下载报表 <ArrowUpRight size={16} />
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="bg-white rounded-3xl p-6 border border-surface-variant/20 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className={`w-12 h-12 rounded-2xl ${card.iconBg} flex items-center justify-center`}>
                  <Icon className={card.color.split(' ')[1]} size={24} />
                </div>
                <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${card.trendUp ? 'bg-emerald-50 text-emerald-600' : 'bg-error/10 text-error'}`}>
                  {card.trendUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                  {card.trend}
                </div>
              </div>
              <h3 className="text-on-surface-variant font-medium text-sm mb-1">{card.title}</h3>
              <p className="text-3xl font-extrabold text-on-surface">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Chart Section */}
      <div className="bg-white rounded-3xl p-6 border border-surface-variant/20 shadow-sm mt-2">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="font-bold text-lg text-on-surface">近7日销售趋势</h3>
            <p className="text-xs text-on-surface-variant mt-1">统计近7天内的有效支付金额</p>
          </div>
        </div>

        {/* CSS-based Bar Chart */}
        <div className="h-64 flex items-end justify-between gap-2 sm:gap-6 pt-4 pb-2">
          {stats?.recentSalesData?.map((day: any, idx: number) => {
            const safeSales = Number(day.sales || 0);
            const heightPercent = Math.max((safeSales / (maxSales || 1)) * 100, 5); // min 5% height
            return (
              <div key={idx} className="flex flex-col items-center flex-1 group">
                <div className="text-xs text-on-surface-variant font-bold mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-surface-container px-2 py-1 rounded-md">
                  ¥{safeSales.toFixed(0)}
                </div>
                <div className="w-full max-w-[40px] bg-primary/20 rounded-t-lg relative overflow-hidden group-hover:bg-primary/30 transition-colors" style={{ height: '100%' }}>
                  <div 
                    className="absolute bottom-0 w-full bg-primary rounded-t-lg transition-all duration-1000 ease-out group-hover:bg-error"
                    style={{ height: `${heightPercent}%` }}
                  ></div>
                </div>
                <span className="text-xs text-on-surface-variant font-medium mt-3">{day.name}</span>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
