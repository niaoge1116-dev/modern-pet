-- 给 products 表增加 specifications 列，类型为 jsonb，默认值为空数组 []
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS specifications jsonb DEFAULT '[]'::jsonb;

-- 强制刷新 Supabase 接口缓存，让新加的列立刻生效
NOTIFY pgrst, 'reload schema';
