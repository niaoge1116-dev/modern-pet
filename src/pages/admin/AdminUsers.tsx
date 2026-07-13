import React, { useState, useEffect } from 'react';
import { User, Users, RefreshCw, Phone, Shield } from 'lucide-react';

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch users');
      }
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="flex flex-col gap-6 animate-fade-in max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-surface p-6 rounded-3xl shadow-sm border border-surface-variant/20">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
            <Users size={24} />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-on-surface">会员管理</h2>
            <p className="text-sm text-on-surface-variant mt-1">
              共有 <span className="text-primary font-bold">{users.length}</span> 位注册会员
            </p>
          </div>
        </div>
        <button 
          onClick={fetchUsers}
          disabled={loading}
          className="flex items-center gap-2 bg-surface-container-low hover:bg-surface-container-high text-on-surface font-bold px-5 py-2.5 rounded-xl transition-colors disabled:opacity-50 text-sm border border-surface-variant/30"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin text-primary' : ''} />
          刷新数据
        </button>
      </div>

      {/* Users Table */}
      <div className="bg-surface rounded-3xl shadow-sm border border-surface-variant/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-lowest border-b border-surface-variant/30">
                <th className="px-6 py-4 text-xs font-extrabold text-on-surface-variant uppercase tracking-wider">会员信息</th>
                <th className="px-6 py-4 text-xs font-extrabold text-on-surface-variant uppercase tracking-wider">联系电话</th>
                <th className="px-6 py-4 text-xs font-extrabold text-on-surface-variant uppercase tracking-wider">积分余额</th>
                <th className="px-6 py-4 text-xs font-extrabold text-on-surface-variant uppercase tracking-wider">注册时间</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-variant/20">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-on-surface-variant">
                    <RefreshCw className="animate-spin mx-auto mb-2 text-primary" size={24} />
                    正在加载会员数据...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-on-surface-variant">
                    <User className="mx-auto mb-2 opacity-50" size={32} />
                    暂无会员数据
                  </td>
                </tr>
              ) : (
                users.map(user => (
                  <tr key={user.id} className="hover:bg-surface-container-lowest/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-surface-variant/30 group-hover:border-primary/50 transition-colors bg-surface-container shrink-0">
                          {user.avatar ? (
                            <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-on-surface-variant">
                              <User size={20} />
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="font-bold text-on-surface text-sm">{user.name}</span>
                          <span className="text-[10px] text-on-surface-variant font-mono bg-surface-container px-2 py-0.5 rounded-md w-fit">ID: {user.id}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-on-surface">
                        <Phone size={14} className="text-on-surface-variant" />
                        <span className="font-mono">{user.phone || '未绑定'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-bold">
                        <Shield size={12} /> {user.points || 0}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-on-surface-variant font-medium">
                      {new Date(user.created_at).toLocaleString('zh-CN', {
                        year: 'numeric', month: '2-digit', day: '2-digit',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
