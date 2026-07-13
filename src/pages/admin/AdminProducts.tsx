import React, { useState, useEffect } from 'react';
import { Pencil, Trash2, Plus, X, Image as ImageIcon, Search, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Admin() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    tag: '',
    image: '',
    section: 'new_arrivals',
    specifications: [] as {name: string, value: string}[]
  });
  
  const [uploading, setUploading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/products');
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error(err);
      showToast('❌ 加载失败，请检查网络');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleOpenModal = (product?: any) => {
    if (product) {
      setIsEditing(true);
      setEditingId(product.id);
      setFormData({
        name: product.name,
        price: String(product.price),
        description: product.description || '',
        tag: product.tag || '',
        image: product.image || '',
        section: product.section || 'new_arrivals',
        specifications: product.specifications || []
      });
    } else {
      setIsEditing(false);
      setEditingId(null);
      setFormData({
        name: '',
        price: '',
        description: '',
        tag: '',
        image: '',
        section: 'new_arrivals',
        specifications: []
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.image) {
      showToast('⚠️ 请填写名称、价格和图片链接');
      return;
    }

    try {
      const url = isEditing ? `/api/products/${editingId}` : '/api/products';
      const method = isEditing ? 'PUT' : 'POST';
      
      const payload = {
        ...formData,
        price_string: `¥${formData.price}`
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || '操作失败');
      }
      
      showToast(isEditing ? '✅ 修改成功' : '✅ 新增成功');
      setIsModalOpen(false);
      fetchProducts();
    } catch (err: any) {
      console.error(err);
      showToast('❌ 保存失败: ' + (err.message || '未知错误'));
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      
      setFormData(prev => ({ ...prev, image: data.url }));
      showToast('✅ 图片上传成功');
    } catch (err) {
      console.error(err);
      showToast('❌ 图片上传失败');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`确定要删除商品 "${name}" 吗？此操作不可恢复。`)) return;
    
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('删除失败');
      showToast('✅ 删除成功');
      fetchProducts();
    } catch (err) {
      console.error(err);
      showToast('❌ 删除失败');
    }
  };

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex-grow w-full bg-[#f8f9fa] min-h-screen pb-[100px]">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[500] bg-inverse-surface/95 text-inverse-on-surface text-xs font-bold px-5 py-3 rounded-2xl shadow-lg flex items-center gap-2 animate-fade-in backdrop-blur-md">
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <div className="bg-surface border-b border-surface-variant/30 sticky top-0 z-10 shadow-sm">
        <div className="px-margin-mobile md:px-margin-desktop py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <ShieldCheck size={24} className="text-primary" />
            <h1 className="font-headline-md text-xl font-extrabold text-on-surface">商城管理后台</h1>
          </div>
          <button 
            onClick={() => navigate('/')}
            className="text-sm font-bold text-on-surface-variant hover:text-primary transition-colors"
          >
            返回商城主页
          </button>
        </div>
      </div>

      <div className="px-margin-mobile md:px-margin-desktop py-8 max-w-[1200px] mx-auto flex flex-col gap-6">
        
        {/* Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-surface-variant/20">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50" size={18} />
            <input 
              type="text" 
              placeholder="搜索商品名称..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-surface-container-lowest border border-surface-variant/30 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            />
          </div>
          
          <button 
            onClick={() => handleOpenModal()}
            className="w-full sm:w-auto bg-primary text-on-primary px-5 py-2.5 rounded-xl font-bold text-sm shadow-md shadow-primary/20 hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <Plus size={18} />
            新增商品
          </button>
        </div>

        {/* Product Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-surface-variant/20 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low/50 text-on-surface-variant text-xs font-bold uppercase tracking-wider border-b border-surface-variant/30">
                  <th className="p-4 whitespace-nowrap">ID</th>
                  <th className="p-4 whitespace-nowrap">商品信息</th>
                  <th className="p-4 whitespace-nowrap">价格</th>
                  <th className="p-4 whitespace-nowrap">所属板块</th>
                  <th className="p-4 whitespace-nowrap text-center">操作</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-on-surface-variant">加载中...</td>
                  </tr>
                ) : filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-on-surface-variant flex flex-col items-center">
                      <Search size={32} className="text-surface-dim mb-2" />
                      没有找到对应的商品
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map(product => (
                    <tr key={product.id} className="border-b border-surface-variant/20 hover:bg-surface-container-lowest transition-colors">
                      <td className="p-4 text-sm text-on-surface-variant">{product.id}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={product.image} alt={product.name} className="w-12 h-12 rounded-lg object-cover bg-surface-container-low shrink-0" />
                          <div className="flex flex-col min-w-[200px]">
                            <span className="font-bold text-sm text-on-surface line-clamp-1">{product.name}</span>
                            <span className="text-xs text-on-surface-variant line-clamp-1">{product.description || '-'}</span>
                            {product.tag && (
                              <span className="bg-secondary/10 text-secondary text-[10px] px-2 py-0.5 rounded-full w-fit mt-1">{product.tag}</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-primary font-bold whitespace-nowrap">¥{product.price}</td>
                      <td className="p-4 text-sm text-on-surface-variant whitespace-nowrap">
                        <span className="bg-surface-container px-2.5 py-1 rounded-md text-xs">{product.section}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => handleOpenModal(product)}
                            className="p-2 text-on-surface-variant hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                            title="编辑"
                          >
                            <Pencil size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(product.id, product.name)}
                            className="p-2 text-on-surface-variant hover:text-error hover:bg-error/10 rounded-lg transition-colors"
                            title="删除"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg relative z-10 flex flex-col max-h-[90vh] animate-scale-up">
            <div className="flex justify-between items-center p-6 border-b border-surface-variant/20">
              <h2 className="font-bold text-lg text-on-surface">{isEditing ? '✏️ 编辑商品' : '✨ 新增商品'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 hover:bg-surface-container-low rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-on-surface-variant">商品名称 *</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="border border-surface-variant/50 rounded-xl px-3 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none" placeholder="例如: 有机红薯磨牙棒" />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-on-surface-variant">价格 (数字) *</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">¥</span>
                  <input required type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full border border-surface-variant/50 rounded-xl pl-8 pr-3 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none" placeholder="24.00" />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-on-surface-variant">所属展示板块 *</label>
                <select value={formData.section} onChange={e => setFormData({...formData, section: e.target.value})} className="border border-surface-variant/50 rounded-xl px-3 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none bg-white">
                  <option value="new_arrivals">新品上市 (new_arrivals)</option>
                  <option value="all_treats">全部零食 (all_treats)</option>
                  <option value="recommended">推荐商品 (recommended)</option>
                  <option value="more_products">更多产品 (more_products)</option>
                  <option value="cart_only">仅购物车展示 (cart_only)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-on-surface-variant">特殊标签 (选填)</label>
                <input type="text" value={formData.tag} onChange={e => setFormData({...formData, tag: e.target.value})} className="border border-surface-variant/50 rounded-xl px-3 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none" placeholder="例如: 畅销 / 新品 / 有机" />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-on-surface-variant">商品描述 (选填)</label>
                <textarea rows={2} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="border border-surface-variant/50 rounded-xl px-3 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none" placeholder="商品一句话简介..." />
              </div>

              {/* Specifications Block */}
              <div className="flex flex-col gap-1.5 mt-2 bg-surface-container-lowest p-4 rounded-xl border border-surface-variant/30">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-bold text-on-surface">商品规格参数</label>
                  <button 
                    type="button" 
                    onClick={() => setFormData(prev => ({...prev, specifications: [...prev.specifications, {name: '', value: ''}]}))}
                    className="text-xs font-bold text-primary hover:text-primary/80 flex items-center gap-1 bg-primary/10 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <Plus size={14} /> 添加规格
                  </button>
                </div>
                {formData.specifications.length === 0 ? (
                  <div className="text-xs text-on-surface-variant/50 italic py-4 border border-dashed border-surface-variant/50 rounded-xl text-center">暂无规格，可点击右上角添加</div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {formData.specifications.map((spec, index) => (
                      <div key={index} className="flex gap-2 items-center">
                        <input 
                          type="text" 
                          placeholder="规格名 (例: 颜色)" 
                          value={spec.name} 
                          onChange={e => {
                            const newSpecs = [...formData.specifications];
                            newSpecs[index] = { ...newSpecs[index], name: e.target.value };
                            setFormData({...formData, specifications: newSpecs});
                          }} 
                          className="w-1/3 border border-surface-variant/50 rounded-xl px-3 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none" 
                        />
                        <input 
                          type="text" 
                          placeholder="规格值 (例: 红色)" 
                          value={spec.value} 
                          onChange={e => {
                            const newSpecs = [...formData.specifications];
                            newSpecs[index] = { ...newSpecs[index], value: e.target.value };
                            setFormData({...formData, specifications: newSpecs});
                          }} 
                          className="flex-1 border border-surface-variant/50 rounded-xl px-3 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none" 
                        />
                        <button 
                          type="button" 
                          onClick={() => {
                            const newSpecs = formData.specifications.filter((_, i) => i !== index);
                            setFormData({...formData, specifications: newSpecs});
                          }}
                          className="p-2 text-on-surface-variant hover:text-error hover:bg-error/10 rounded-lg transition-colors flex-shrink-0"
                          title="删除规格"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-on-surface-variant">商品图片 *</label>
                <div className="flex gap-2">
                  <input 
                    required 
                    type="url" 
                    value={formData.image} 
                    onChange={e => setFormData({...formData, image: e.target.value})} 
                    className="flex-1 border border-surface-variant/50 rounded-xl px-3 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none" 
                    placeholder="可填写网络链接，或点击右侧上传本机图片" 
                  />
                  <div className="relative">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      disabled={uploading}
                    />
                    <button type="button" className="px-4 py-2 bg-surface-container text-on-surface-variant rounded-xl font-bold text-sm border border-surface-variant/50 hover:bg-surface-container-high transition-colors whitespace-nowrap flex items-center gap-2">
                      <ImageIcon size={16} />
                      {uploading ? '上传中...' : '上传图片'}
                    </button>
                  </div>
                </div>
                {formData.image && (
                  <div className="mt-2 w-full h-32 bg-surface-container rounded-xl overflow-hidden border border-surface-variant/30 flex items-center justify-center">
                    <img src={formData.image} alt="Preview" className="max-w-full max-h-full object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} />
                  </div>
                )}
              </div>
            </form>
            
            <div className="p-6 border-t border-surface-variant/20 flex justify-end gap-3 bg-surface/50 rounded-b-3xl">
              <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl font-bold text-sm text-on-surface hover:bg-surface-container-low transition-colors">
                取消
              </button>
              <button type="button" onClick={handleSubmit} className="px-6 py-2.5 bg-primary text-on-primary rounded-xl font-bold text-sm hover:opacity-90 active:scale-95 transition-all shadow-md">
                保存商品
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
