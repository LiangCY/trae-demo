-- 创建支出记录表
CREATE TABLE IF NOT EXISTS expenses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  amount DECIMAL(12,2) NOT NULL CHECK (amount > 0), -- 支出金额，最大支持千亿级别，精确到分
  description TEXT, -- 支出描述/备注
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT, -- 分类ID，不允许删除有支出记录的分类
  date DATE NOT NULL DEFAULT CURRENT_DATE, -- 支出日期
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, -- 用户ID
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(), -- 创建时间
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() -- 更新时间
);

-- 创建更新时间触发器
DROP TRIGGER IF EXISTS update_expenses_updated_at ON expenses;
CREATE TRIGGER update_expenses_updated_at 
    BEFORE UPDATE ON expenses 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- 创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_expenses_user_id ON expenses(user_id);
CREATE INDEX IF NOT EXISTS idx_expenses_category_id ON expenses(category_id);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);
CREATE INDEX IF NOT EXISTS idx_expenses_user_date ON expenses(user_id, date DESC); -- 复合索引，用于按用户和日期排序
CREATE INDEX IF NOT EXISTS idx_expenses_user_category ON expenses(user_id, category_id); -- 复合索引，用于分类统计
CREATE INDEX IF NOT EXISTS idx_expenses_created_at ON expenses(created_at DESC); -- 按创建时间排序

-- 启用行级安全策略
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- 创建策略：用户只能访问自己的支出记录
CREATE POLICY "Users can view their own expenses" ON expenses
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own expenses" ON expenses
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own expenses" ON expenses
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own expenses" ON expenses
  FOR DELETE USING (auth.uid() = user_id);

-- 创建一些示例数据（可选，仅在开发环境使用）
-- 注意：执行前请确保已登录应用，且已有分类数据
/*
INSERT INTO expenses (amount, description, category_id, date, user_id) VALUES
  (25.50, '午餐', (SELECT id FROM categories WHERE name = '餐饮' AND user_id = auth.uid() LIMIT 1), CURRENT_DATE, auth.uid()),
  (8.00, '地铁', (SELECT id FROM categories WHERE name = '交通' AND user_id = auth.uid() LIMIT 1), CURRENT_DATE, auth.uid()),
  (120.00, '超市购物', (SELECT id FROM categories WHERE name = '购物' AND user_id = auth.uid() LIMIT 1), CURRENT_DATE - INTERVAL '1 day', auth.uid()),
  (15.00, '电影票', (SELECT id FROM categories WHERE name = '娱乐' AND user_id = auth.uid() LIMIT 1), CURRENT_DATE - INTERVAL '2 days', auth.uid())
ON CONFLICT DO NOTHING;
*/

-- 创建一些有用的视图
CREATE OR REPLACE VIEW user_expenses_with_categories AS
SELECT 
  e.id,
  e.amount,
  e.description,
  e.date,
  e.created_at,
  e.updated_at,
  e.user_id,
  c.id as category_id,
  c.name as category_name,
  c.color as category_color,
  c.icon as category_icon
FROM expenses e
JOIN categories c ON e.category_id = c.id;

-- 创建月度统计视图
CREATE OR REPLACE VIEW monthly_expense_stats AS
SELECT 
  user_id,
  EXTRACT(YEAR FROM date) as year,
  EXTRACT(MONTH FROM date) as month,
  COUNT(*) as expense_count,
  SUM(amount) as total_amount,
  AVG(amount) as avg_amount
FROM expenses
GROUP BY user_id, EXTRACT(YEAR FROM date), EXTRACT(MONTH FROM date)
ORDER BY year DESC, month DESC;

-- 创建分类统计视图
CREATE OR REPLACE VIEW category_expense_stats AS
SELECT 
  e.user_id,
  c.id as category_id,
  c.name as category_name,
  c.color as category_color,
  COUNT(*) as expense_count,
  SUM(e.amount) as total_amount,
  AVG(e.amount) as avg_amount
FROM expenses e
JOIN categories c ON e.category_id = c.id
GROUP BY e.user_id, c.id, c.name, c.color
ORDER BY total_amount DESC;