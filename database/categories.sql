-- 创建分类表
CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  color VARCHAR(7) NOT NULL DEFAULT '#3B82F6', -- 十六进制颜色代码
  icon VARCHAR(50), -- 图标名称或类名
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建更新时间触发器
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_categories_updated_at 
    BEFORE UPDATE ON categories 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_categories_user_id ON categories(user_id);
CREATE INDEX IF NOT EXISTS idx_categories_name ON categories(name);

-- 为当前用户插入一些默认分类
INSERT INTO categories (name, color, icon, user_id) VALUES
  ('餐饮', '#EF4444', 'utensils', auth.uid()),
  ('交通', '#3B82F6', 'car', auth.uid()),
  ('购物', '#10B981', 'shopping-bag', auth.uid()),
  ('娱乐', '#F59E0B', 'gamepad-2', auth.uid()),
  ('医疗', '#8B5CF6', 'heart-pulse', auth.uid()),
  ('教育', '#06B6D4', 'graduation-cap', auth.uid()),
  ('住房', '#84CC16', 'home', auth.uid()),
  ('其他', '#6B7280', 'more-horizontal', auth.uid())
ON CONFLICT DO NOTHING;

-- 启用行级安全策略
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- 创建策略：用户只能访问自己的分类
CREATE POLICY "Users can view their own categories" ON categories
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own categories" ON categories
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own categories" ON categories
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own categories" ON categories
  FOR DELETE USING (auth.uid() = user_id);