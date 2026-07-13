-- 该脚本用于重置并升级订单表到最新结构，解决新下单报错和旧数据不兼容问题

-- 1. 禁用原表的 RLS（如果有）并删除旧表
DROP TABLE IF EXISTS public.orders;

-- 2. 创建全新的 orders 表，包含最新的所有字段
CREATE TABLE public.orders (
    id TEXT PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    status TEXT NOT NULL,
    tab TEXT NOT NULL,
    date TEXT NOT NULL,
    total NUMERIC NOT NULL,
    image TEXT NOT NULL,
    name TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    logistics TEXT,
    items JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 3. 允许所有匿名访问（因为我们在后端通过 user_id 进行逻辑鉴权）
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all anon" ON public.orders;
CREATE POLICY "Allow all anon" ON public.orders FOR ALL TO anon USING (true) WITH CHECK (true);

-- 注意：如果你是在 Supabase SQL Editor 中执行的此脚本，执行后缓存会自动刷新。
-- 这之后你就可以在前端正常下单，并且在管理员后台正常查看和发货了！
