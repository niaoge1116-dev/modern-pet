-- 开启 RLS 并允许所有的匿名 (anon) 读写请求
-- 这样后端 API 就可以正常写入和读取数据了

-- 1. 确保 RLS 是开启的（Supabase 的标准规范）
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- 2. 删除之前可能残留的策略（如果报错可忽略）
DROP POLICY IF EXISTS "Allow all anon" ON public.addresses;
DROP POLICY IF EXISTS "Allow all anon" ON public.pets;
DROP POLICY IF EXISTS "Allow all anon" ON public.favorites;
DROP POLICY IF EXISTS "Allow all anon" ON public.orders;

-- 3. 创建允许所有匿名访问的策略（因为我们在后端通过代码进行了 user_id 的鉴权，所以数据库层放行所有请求即可）
CREATE POLICY "Allow all anon" ON public.addresses FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all anon" ON public.pets FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all anon" ON public.favorites FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all anon" ON public.orders FOR ALL TO anon USING (true) WITH CHECK (true);
