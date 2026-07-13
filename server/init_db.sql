-- 1. Create users table (for the user profile)
CREATE TABLE IF NOT EXISTS public.users (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  tag text,
  avatar text,
  stats jsonb DEFAULT '[]'::jsonb
);

-- 2. Create products table (combining all products)
CREATE TABLE IF NOT EXISTS public.products (
  id serial PRIMARY KEY,
  name text NOT NULL,
  price numeric NOT NULL,
  price_string text, -- to store original string like '$24' if needed, or we just format numeric
  description text,
  tag text,
  image text NOT NULL,
  section text NOT NULL -- 'new_arrivals', 'all_treats', 'recommended', 'more_products', 'cart_only'
);

-- 3. Create cart_items table
CREATE TABLE IF NOT EXISTS public.cart_items (
  id serial PRIMARY KEY,
  product_id integer REFERENCES public.products(id),
  quantity integer NOT NULL DEFAULT 1
);

-- 4. Create orders table
CREATE TABLE IF NOT EXISTS public.orders (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  order_number text NOT NULL,
  user_name text NOT NULL,
  total_amount numeric NOT NULL,
  status text NOT NULL,
  items_count integer NOT NULL DEFAULT 1,
  logistics text,
  created_at timestamp with time zone DEFAULT now()
);

-- 5. Insert data
INSERT INTO public.users (name, tag, avatar, stats)
VALUES (
  '贝拉 (金毛)',
  '金卡会员',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuAc-PXPfELrSbHQul8qh6qp9yrovq7lV_D2dmDOYsmGUP_-Ux9KT5hW4RL6XO1q866r-PKEhsyonUXsINMS9JHPhS9LflSthTv0--y5E7KF_C95yxN5rO9aWhrC96D3LnLvJRJubzFQtiW-o56034U8t81Srk_BZ5DhYUQ6bcxn65uzEcOHHMMjegpFxr3761mYfw9QNZRMXuEqQ0wMWEYWFCAPGUGZwmzfBeXDyhb4isIvpiZ7Iv2xsfMC9Fn47m5O33f01vz0CKBK',
  '[{"value": "12", "label": "收藏"}, {"value": "4", "label": "订单"}, {"value": "450", "label": "积分"}]'::jsonb
);

INSERT INTO public.products (id, name, price, price_string, description, tag, image, section)
VALUES 
(1, '手工红薯磨牙棒', 24, '$24', '单一成分，低温慢烤。', '新品', 'https://lh3.googleusercontent.com/aida-public/AB6AXuBuJomEFewVDbfZk7B9UX2Jwir0MALag4mnZJ7I8Cy5fz5SOJ_TFce3f48HAIMXUaPipdDOYyOi0MXJX09Pf7jMy9L9YSEkI0FUUOvpqgWpxOfPG6WMHfF48ZB4qiKJyzaT_lP0_Q0RByKwxkBKjSUbUWBLdWhYSK4gksi9CSLW1id-jOwRym56_Zb54skiwFj1MWRNNsWm0U1U3I-OyLstAAEKlrgXVxHHrx1pk3cpuFwv85rufgVHXtnZB_vaeZY4wZ8ZrSYkw7Mt', 'new_arrivals'),
(2, '野生三文鱼块', 32, '$32', '富含Omega-3，生骨肉冻干。', '畅销', 'https://lh3.googleusercontent.com/aida-public/AB6AXuBeDsoSXA5Oy59UtMEOt538TXtL7tCkz376UyeTOFczoqMjdZ-hxPa-cvHZkQ3BhBU304ZqVXoACFkhF6phzFSAp8Z6RRptjJZadxczyv6PQEQGRXaop1ntTeojJJd0JD9lnGkqoEGmZp6u7MLIP3HL3kZPLaM45WL61LnBtJ6OufJR_nSEtbywllCwvCqyyArA4XTj7AqdxtLFMXpGXOlUvWIaZnVSmQJIdquuRuawvhWEHUjGD75bBi9HY4mL276Mjwdcrcp3QX8u', 'new_arrivals'),
(3, '有机骨汤粉', 18, '$18', '关节养护粉。', NULL, 'https://lh3.googleusercontent.com/aida-public/AB6AXuABdIFrlBI_GxJ6Y0jxEE-0oAeT_QvOPv0EX0Re7s2_7cfCdxSZzNKTlSdCjxutFyZVlPNF-xuFCXagQjcuqJszm4REP8UPyfc9-I1o8N-fp7glKIru2uFooVRB0dq92bh6lsr8HHxAVc0XkZR_BShac89xPrscMBjRGtztgdAGRm7_O04CNvoxWavZ0VyGpN-FZ3TA0hxg6ckKEvaqvPQ4GzwDTjvk2lXl4y73GdMAFnNNRFdy5bGcgq1xDmglvePJ7ONd7xMMGYgG', 'new_arrivals'),

(4, '红薯磨牙棒', 14.99, '$14.99', '8盎司 • 无谷', 'Organic', 'https://lh3.googleusercontent.com/aida-public/AB6AXuBuJomEFewVDbfZk7B9UX2Jwir0MALag4mnZJ7I8Cy5fz5SOJ_TFce3f48HAIMXUaPipdDOYyOi0MXJX09Pf7jMy9L9YSEkI0FUUOvpqgWpxOfPG6WMHfF48ZB4qiKJyzaT_lP0_Q0RByKwxkBKjSUbUWBLdWhYSK4gksi9CSLW1id-jOwRym56_Zb54skiwFj1MWRNNsWm0U1U3I-OyLstAAEKlrgXVxHHrx1pk3cpuFwv85rufgVHXtnZB_vaeZY4wZ8ZrSYkw7Mt', 'all_treats'),
(5, '野生三文鱼干', 22.00, '$22.00', '6盎司 • 单一成分', 'Best Seller', 'https://lh3.googleusercontent.com/aida-public/AB6AXuBeDsoSXA5Oy59UtMEOt538TXtL7tCkz376UyeTOFczoqMjdZ-hxPa-cvHZkQ3BhBU304ZqVXoACFkhF6phzFSAp8Z6RRptjJZadxczyv6PQEQGRXaop1ntTeojJJd0JD9lnGkqoEGmZp6u7MLIP3HL3kZPLaM45WL61LnBtJ6OufJR_nSEtbywllCwvCqyyArA4XTj7AqdxtLFMXpGXOlUvWIaZnVSmQJIdquuRuawvhWEHUjGD75bBi9HY4mL276Mjwdcrcp3QX8u', 'all_treats'),
(6, '花生酱磨牙骨', 12.50, '$12.50', '12盎司 • 烘焙', NULL, 'https://lh3.googleusercontent.com/aida-public/AB6AXuABX16JX5D9mTQcsMfUKhftb9XBeGi4PKPD_GG9XTJWz95S541MbJkufZpdeK9qPL2zU9YnttYMmis-tbuEuPCBe4y5eZV3zDrYX5P4CuzELAyLXBe4yA3lUbBIdYMJvmht1LVfSZ5DApRMc59zla2nM6Nix6MWKdAiZJ9jqgyC_FrqtwiMbrx0mYTgDNXZHUCwJPYJBLu9QB9es8VZrVuoS2FF9Rjt9JmBGwjyNhxh75EEzSfZVSsJnnv0Sh1CqLe_ruwdp7-qyov1', 'all_treats'),
(7, '鸭肝脆片', 18.00, '$18.00', '4盎司 • 冻干', 'New', 'https://lh3.googleusercontent.com/aida-public/AB6AXuCzqaJRpYPeOhkOapkOcZxMGW-R0suLZF36TrRZr1LrKsryswrg95y5K8FLRr15pd7H7zhdJwfhpT4SzsvKuppRa3C2W_LvoVOaTynP3VJVBsmkY1-fgjQeXNI05PlMWU9x_iadLXx2tiCddik5shmexkpJmnw6FMdZHFm59hzoLrqjp9i6qCxcxWtH_zQGAYHQhlZVfIOT_ch9fmUOuzYFmmtcYH6UmRoaSxenXsh-tlAUivvbX1uZ9MP658viZv0axUX7i1E5akX_', 'all_treats'),

(201, '三文鱼皮脆', 12.00, '$12.00', NULL, '有机', 'https://lh3.googleusercontent.com/aida-public/AB6AXuCzqaJRpYPeOhkOapkOcZxMGW-R0suLZF36TrRZr1LrKsryswrg95y5K8FLRr15pd7H7zhdJwfhpT4SzsvKuppRa3C2W_LvoVOaTynP3VJVBsmkY1-fgjQeXNI05PlMWU9x_iadLXx2tiCddik5shmexkpJmnw6FMdZHFm59hzoLrqjp9i6qCxcxWtH_zQGAYHQhlZVfIOT_ch9fmUOuzYFmmtcYH6UmRoaSxenXsh-tlAUivvbX1uZ9MP658viZv0axUX7i1E5akX_', 'recommended'),
(202, '陶瓷饮水碗', 24.00, '$24.00', NULL, NULL, 'https://lh3.googleusercontent.com/aida-public/AB6AXuD2lYAMgQFEUMphItCnjtIprnZ2RprnP8UOv5piddwrsNY2-0Tz-a7teWIekf2VjVJwZAbBPfnWDQTVmlW0w_wwPmyctAsfmgYLhE8Jct8O2khLEUhLosDAxlv4Im7SoccXSI4eUHgVpAu0EZHSkh1BBPY1ezsjQQRplCWHDYN9ivOUFqEOqhyY9RJiYhz9SrjwNDmCUEgydtNUpCUnS9knGlajZdxuOekx1Cp8Sd8JFT6P5KpUxGj1mrAwLGpuk7VroCUwNSsC6R03', 'recommended'),
(203, '燕麦洗发水', 16.00, '$16.00', NULL, NULL, 'https://lh3.googleusercontent.com/aida-public/AB6AXuAY1TfVLQLOJDdfSdLfpJ9Ba6ztEuyQSp7i1aRSTKLQOGyY5alGZH2s1tpdeSxomiV3p03gqL1sWPeTdvt0rO3_3FWbhw3OfpC9PWsuAl6xb0aNNwpsxpVdBPir7rst_DV8Wcn70J7hYD3YRXnGwD4kMjhCQq8WvIOonPHnsKSFZr8jairlsSPPh7QombM6VcI7kD_Avo5BAi4L4D_2Z2VxK7f3FuTG_cBKB5Fx7rwBkBTaq6v6yTJn0Owfg8t53IZ2CwvhwmaqqRyS', 'recommended'),

(11, '原切烘焙鸡肉条', 16.50, '$16.50', '6盎司 • 低脂原肉烘干，嚼劲十足', '热销', 'https://lh3.googleusercontent.com/aida-public/AB6AXuAc-PXPfELrSbHQul8qh6qp9yrovq7lV_D2dmDOYsmGUP_-Ux9KT5hW4RL6XO1q866r-PKEhsyonUXsINMS9JHPhS9LflSthTv0--y5E7KF_C95yxN5rO9aWhrC96D3LnLvJRJubzFQtiW-o56034U8t81Srk_BZ5DhYUQ6bcxn65uzEcOHHMMjegpFxr3761mYfw9QNZRMXuEqQ0wMWEYWFCAPGUGZwmzfBeXDyhb4isIvpiZ7Iv2xsfMC9Fn47m5O33f01vz0CKBK', 'more_products'),
(12, '天然鹿角洁齿耐咬棒', 28.00, '$28.00', '单支装 • 兽医推荐，健康摩擦牙齿', '洁齿', 'https://lh3.googleusercontent.com/aida-public/AB6AXuAD1DHxFlsAi4qbkNt4sprexWhjyTxks2Miyz8_jzz2Ku8Tu8YAHk3GX25WOMhHDDGPKLs3165m_wD26fSCOVbpPTvan6yJaM9sKmmkmtB2gGSbYx0AJKqvFgIFI6yHtpA5EEwAcH8VOSFfVEIrNPmoJFGEBov4RLCtAZ2xcevQQZ-vrvbvvEbJtUqrWHyE4l7hCvWnqYBIOiUGNs0wTZKLkFoJ6hDJgXfqt9aITHu2zC7EGAcb2RfinXfilTpuxdLbv5XC0lb-89JJ', 'more_products'),
(13, '深海金枪鱼湿粮泥', 14.00, '$14.00', '4支装 • 补充水分与牛磺酸', NULL, 'https://lh3.googleusercontent.com/aida-public/AB6AXuBeDsoSXA5Oy59UtMEOt538TXtL7tCkz376UyeTOFczoqMjdZ-hxPa-cvHZkQ3BhBU304ZqVXoACFkhF6phzFSAp8Z6RRptjJZadxczyv6PQEQGRXaop1ntTeojJJd0JD9lnGkqoEGmZp6u7MLIP3HL3kZPLaM45WL61LnBtJ6OufJR_nSEtbywllCwvCqyyArA4XTj7AqdxtLFMXpGXOlUvWIaZnVSmQJIdquuRuawvhWEHUjGD75bBi9HY4mL276Mjwdcrcp3QX8u', 'more_products'),
(14, '极地磷虾冻干碎', 22.50, '$22.50', '3盎司 • 美毛护肤，黄金配方', '春季推荐', 'https://lh3.googleusercontent.com/aida-public/AB6AXuABdIFrlBI_GxJ6Y0jxEE-0oAeT_QvOPv0EX0Re7s2_7cfCdxSZzNKTlSdCjxutFyZVlPNF-xuFCXagQjcuqJszm4REP8UPyfc9-I1o8N-fp7glKIru2uFooVRB0dq92bh6lsr8HHxAVc0XkZR_BShac89xPrscMBjRGtztgdAGRm7_O04CNvoxWavZ0VyGpN-FZ3TA0hxg6ckKEvaqvPQ4GzwDTjvk2lXl4y73GdMAFnNNRFdy5bGcgq1xDmglvePJ7ONd7xMMGYgG', 'more_products'),

(101, '经典皮质项圈', 45.00, '$45.00', '尺寸: 中号 • 鞍褐色', NULL, 'https://lh3.googleusercontent.com/aida-public/AB6AXuAD1DHxFlsAi4qbkNt4sprexWhjyTxks2Miyz8_jzz2Ku8Tu8YAHk3GX25WOMhHDDGPKLs3165m_wD26fSCOVbpPTvan6yJaM9sKmmkmtB2gGSbYx0AJKqvFgIFI6yHtpA5EEwAcH8VOSFfVEIrNPmoJFGEBov4RLCtAZ2xcevQQZ-vrvbvvEbJtUqrWHyE4l7hCvWnqYBIOiUGNs0wTZKLkFoJ6hDJgXfqt9aITHu2zC7EGAcb2RfinXfilTpuxdLbv5XC0lb-89JJ', 'cart_only'),
(102, '有机麻制磨牙玩具', 18.00, '$18.00', '耐用咬胶玩具', NULL, 'https://lh3.googleusercontent.com/aida-public/AB6AXuABX16JX5D9mTQcsMfUKhftb9XBeGi4PKPD_GG9XTJWz95S541MbJkufZpdeK9qPL2zU9YnttYMmis-tbuEuPCBe4y5eZV3zDrYX5P4CuzELAyLXBe4yA3lUbBIdYMJvmht1LVfSZ5DApRMc59zla2nM6Nix6MWKdAiZJ9jqgyC_FrqtwiMbrx0mYTgDNXZHUCwJPYJBLu9QB9es8VZrVuoS2FF9Rjt9JmBGwjyNhxh75EEzSfZVSsJnnv0Sh1CqLe_ruwdp7-qyov1', 'cart_only')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.cart_items (product_id, quantity)
VALUES 
(101, 1),
(102, 2);

INSERT INTO public.orders (order_number, user_name, total_amount, status, items_count, logistics, created_at)
VALUES
('ORD-1001', '张先生', 120.50, '待发货', 3, '等待商家打包', now() - interval '2 hours'),
('ORD-1002', '李女士', 45.00, '待付款', 1, '暂未发货', now() - interval '3 hours'),
('ORD-1003', '王先生', 299.00, '已发货', 5, '【北京市】已到达朝阳区运转中心', now() - interval '1 day'),
('ORD-1004', '赵女士', 88.00, '已完成', 2, '您的包裹已由驿站代签收', now() - interval '2 days'),
('ORD-1005', '刘先生', 16.50, '已完成', 1, '您的包裹已由驿站代签收', now() - interval '2 days'),
('ORD-1006', '陈女士', 450.00, '售后', 8, '退货处理中', now() - interval '3 days'),
('ORD-1007', '林先生', 12.00, '已完成', 1, '您的包裹已由驿站代签收', now() - interval '4 days'),
('ORD-1008', '郭女士', 64.00, '已发货', 2, '【上海市】快件已发往浦东新区', now() - interval '4 days');

-- Fix sequence
SELECT setval('products_id_seq', (SELECT MAX(id) FROM products));

-- 6. Disable Row Level Security (so our app can read the data)
ALTER TABLE public.products DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders DISABLE ROW LEVEL SECURITY;
