-- 1. 彻底关闭所有表的行级安全策略 (RLS)
-- 这是导致“保存失败”和“前台看不到商品”的根本原因！
ALTER TABLE public.products DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders DISABLE ROW LEVEL SECURITY;

-- 2. 修复 products 表的主键序列 (避免 duplicate key 错误)
SELECT setval(
  pg_get_serial_sequence('public.products', 'id'), 
  COALESCE((SELECT MAX(id) FROM public.products) + 1, 1), 
  false
);

-- 3. 补全缺失的订单数据 (仅在没有订单时插入)
INSERT INTO public.orders (order_number, user_name, total_amount, status, items_count, logistics, created_at)
SELECT 'ORD-1001', '张先生', 120.50, '待发货', 3, '等待商家打包', now() - interval '2 hours'
WHERE NOT EXISTS (SELECT 1 FROM public.orders);

INSERT INTO public.orders (order_number, user_name, total_amount, status, items_count, logistics, created_at)
SELECT 'ORD-1002', '李女士', 45.00, '待付款', 1, '暂未发货', now() - interval '3 hours'
WHERE NOT EXISTS (SELECT 1 FROM public.orders WHERE order_number = 'ORD-1002');

INSERT INTO public.orders (order_number, user_name, total_amount, status, items_count, logistics, created_at)
SELECT 'ORD-1003', '王先生', 299.00, '已发货', 5, '【北京市】已到达朝阳区运转中心', now() - interval '1 day'
WHERE NOT EXISTS (SELECT 1 FROM public.orders WHERE order_number = 'ORD-1003');

INSERT INTO public.orders (order_number, user_name, total_amount, status, items_count, logistics, created_at)
SELECT 'ORD-1004', '赵女士', 88.00, '已完成', 2, '您的包裹已由驿站代签收', now() - interval '2 days'
WHERE NOT EXISTS (SELECT 1 FROM public.orders WHERE order_number = 'ORD-1004');

INSERT INTO public.orders (order_number, user_name, total_amount, status, items_count, logistics, created_at)
SELECT 'ORD-1005', '刘先生', 16.50, '已完成', 1, '您的包裹已由驿站代签收', now() - interval '2 days'
WHERE NOT EXISTS (SELECT 1 FROM public.orders WHERE order_number = 'ORD-1005');
