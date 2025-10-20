# Next.js 迁移待办清单

## 📋 项目迁移总览

**目标**: 将当前 React + Vite + TypeScript 记账软件完整迁移至 Next.js 14 框架
**预计工期**: 3-5 个工作日
**关键要求**: 保持所有功能和用户体验不变

---

## 🚀 第一阶段：项目初始化

### ✅ 环境准备
- [ ] 创建新的 Next.js 14 项目
  ```bash
  npx create-next-app@latest accounting-nextjs --typescript --tailwind --eslint --app
  ```
- [ ] 配置项目基础设置
  - [ ] 更新 `package.json` 依赖
  - [ ] 配置 `tsconfig.json`
  - [ ] 设置 `next.config.js`
- [ ] 安装必要依赖包
  ```bash
  npm install zustand lucide-react recharts sonner clsx tailwind-merge
  ```

### 📁 目录结构创建
- [ ] 创建 `/app` 目录结构
  - [ ] `/app/layout.tsx` - 根布局
  - [ ] `/app/page.tsx` - 首页
  - [ ] `/app/add/page.tsx` - 记账页面
  - [ ] `/app/transactions/page.tsx` - 交易列表
  - [ ] `/app/statistics/page.tsx` - 统计报表
  - [ ] `/app/categories/page.tsx` - 分类管理
  - [ ] `/app/globals.css` - 全局样式
  - [ ] `/app/not-found.tsx` - 404页面
- [ ] 创建 `/components` 目录
- [ ] 创建 `/lib` 目录
- [ ] 创建 `/types` 目录
- [ ] 创建 `/store` 目录

---

## 🔧 第二阶段：核心功能迁移

### 📊 状态管理迁移
- [ ] 迁移 `/src/types/index.ts` → `/types/index.ts`
  - [ ] 复制所有接口定义
  - [ ] 验证类型导入路径
- [ ] 迁移 `/src/store/useAccountingStore.ts` → `/store/useAccountingStore.ts`
  - [ ] 复制 Zustand store 逻辑
  - [ ] 更新导入路径
  - [ ] 添加 'use client' 指令
- [ ] 迁移 `/src/lib/utils.ts` → `/lib/utils.ts`
  - [ ] 复制工具函数
  - [ ] 更新导入路径

### 🎨 样式配置
- [ ] 配置 Tailwind CSS
  - [ ] 更新 `tailwind.config.js` 扫描路径
  - [ ] 迁移 `/src/index.css` → `/app/globals.css`
  - [ ] 验证所有样式类正常工作
- [ ] 配置字体和主题
  - [ ] 设置系统字体
  - [ ] 配置颜色变量

### 🧩 通用组件迁移
- [ ] 迁移 `/src/components/BottomNavigation.tsx` → `/components/BottomNavigation.tsx`
  - [ ] 更新 React Router Link → Next.js Link
  - [ ] 更新 `useLocation` → `usePathname`
  - [ ] 添加 'use client' 指令
  - [ ] 测试导航功能
- [ ] 迁移 `/src/components/Empty.tsx` → `/components/Empty.tsx`
  - [ ] 直接复制组件代码
  - [ ] 更新导入路径

---

## 📄 第三阶段：页面组件迁移

### 🏠 首页迁移 (`/app/page.tsx`)
- [ ] 迁移 `/src/pages/Home.tsx` 逻辑
  - [ ] 复制组件代码
  - [ ] 添加 'use client' 指令
  - [ ] 更新导入路径
  - [ ] 更新路由跳转逻辑
- [ ] 测试功能
  - [ ] 收支概览显示
  - [ ] 快速记账按钮
  - [ ] 最近记录列表
  - [ ] 底部导航

### ➕ 记账页面迁移 (`/app/add/page.tsx`)
- [ ] 迁移 `/src/pages/AddTransaction.tsx` 逻辑
  - [ ] 复制组件代码
  - [ ] 添加 'use client' 指令
  - [ ] 更新导入路径
  - [ ] 更新路由跳转逻辑
- [ ] 测试功能
  - [ ] 收支类型切换
  - [ ] 金额输入键盘
  - [ ] 分类选择
  - [ ] 备注输入
  - [ ] 日期选择
  - [ ] 保存功能

### 📋 交易列表迁移 (`/app/transactions/page.tsx`)
- [ ] 迁移 `/src/pages/TransactionList.tsx` 逻辑
  - [ ] 复制组件代码
  - [ ] 添加 'use client' 指令
  - [ ] 更新导入路径
- [ ] 测试功能
  - [ ] 交易记录列表
  - [ ] 筛选功能
  - [ ] 编辑删除操作
  - [ ] 分页或无限滚动

### 📊 统计报表迁移 (`/app/statistics/page.tsx`)
- [ ] 迁移 `/src/pages/Statistics.tsx` 逻辑
  - [ ] 复制组件代码
  - [ ] 添加 'use client' 指令
  - [ ] 更新导入路径
  - [ ] 确保 Recharts 正常工作
- [ ] 测试功能
  - [ ] 收支统计图表
  - [ ] 分类占比饼图
  - [ ] 月度对比
  - [ ] 数据交互

### 🏷️ 分类管理迁移 (`/app/categories/page.tsx`)
- [ ] 迁移 `/src/pages/CategoryManagement.tsx` 逻辑
  - [ ] 复制组件代码
  - [ ] 添加 'use client' 指令
  - [ ] 更新导入路径
- [ ] 测试功能
  - [ ] 分类列表显示
  - [ ] 添加新分类
  - [ ] 编辑分类
  - [ ] 删除分类
  - [ ] 图标选择

### 🎯 根布局创建 (`/app/layout.tsx`)
- [ ] 创建根布局组件
  - [ ] 设置 HTML 结构
  - [ ] 导入全局样式
  - [ ] 配置元数据
  - [ ] 集成 BottomNavigation
- [ ] 优化 SEO 设置
  - [ ] 设置页面标题
  - [ ] 配置 meta 标签
  - [ ] 添加 favicon

---

## 🔍 第四阶段：测试与优化

### 🧪 功能测试
- [ ] 完整功能流程测试
  - [ ] 添加收入记录
  - [ ] 添加支出记录
  - [ ] 查看交易列表
  - [ ] 编辑删除记录
  - [ ] 查看统计报表
  - [ ] 管理分类
- [ ] 路由导航测试
  - [ ] 所有页面跳转正常
  - [ ] 浏览器前进后退
  - [ ] 直接访问 URL
- [ ] 状态管理测试
  - [ ] 数据在页面间正确共享
  - [ ] 本地存储持久化
  - [ ] 页面刷新数据保持

### 📱 响应式测试
- [ ] 移动端适配
  - [ ] iPhone 各尺寸
  - [ ] Android 各尺寸
  - [ ] 横屏竖屏切换
- [ ] 桌面端适配
  - [ ] 不同分辨率
  - [ ] 浏览器缩放

### ⚡ 性能优化
- [ ] 代码分割优化
  - [ ] 动态导入大型组件
  - [ ] 路由级别代码分割
- [ ] 图片优化
  - [ ] 使用 Next.js Image 组件
  - [ ] 配置图片压缩
- [ ] 缓存策略
  - [ ] 静态资源缓存
  - [ ] API 响应缓存

### 🔧 配置优化
- [ ] 生产环境配置
  - [ ] 环境变量设置
  - [ ] 构建优化配置
  - [ ] 错误边界处理
- [ ] 开发体验优化
  - [ ] ESLint 规则配置
  - [ ] Prettier 格式化
  - [ ] 热重载测试

---

## 🚀 第五阶段：部署准备

### 📦 构建测试
- [ ] 本地构建测试
  ```bash
  npm run build
  npm run start
  ```
- [ ] 构建产物检查
  - [ ] 包体积分析
  - [ ] 性能指标检查
  - [ ] 错误日志检查

### 🌐 部署配置
- [ ] Vercel 部署配置
  - [ ] 项目连接
  - [ ] 环境变量设置
  - [ ] 域名配置
- [ ] 备用部署方案
  - [ ] Netlify 配置
  - [ ] 自托管方案

---

## ✅ 验收标准

### 功能完整性检查
- [ ] ✅ 所有原有功能正常工作
- [ ] ✅ 数据结构保持一致
- [ ] ✅ 用户交互体验无差异
- [ ] ✅ 性能指标达标（首屏 < 2s）

### UI/UX 一致性检查
- [ ] ✅ 界面外观完全一致
- [ ] ✅ 动画效果保持
- [ ] ✅ 响应式布局正常
- [ ] ✅ 触摸交互流畅

### 技术指标检查
- [ ] ✅ TypeScript 类型检查通过
- [ ] ✅ ESLint 检查无错误
- [ ] ✅ 构建成功无警告
- [ ] ✅ 所有测试用例通过

---

## 📝 注意事项

### ⚠️ 关键风险点
1. **客户端状态**: 确保所有使用状态的组件添加 'use client'
2. **路由跳转**: 仔细替换所有 React Router 相关代码
3. **依赖兼容**: 验证所有第三方库与 Next.js 兼容性
4. **性能回归**: 监控迁移后的性能指标

### 💡 最佳实践
1. **渐进迁移**: 一次迁移一个页面，确保每步都可验证
2. **保留备份**: 保持原项目完整，便于对比和回滚
3. **详细测试**: 每个功能都要在多种设备上测试
4. **文档记录**: 记录迁移过程中遇到的问题和解决方案

---

## 📅 时间规划

- **第1天**: 项目初始化 + 核心功能迁移
- **第2天**: 首页 + 记账页面迁移
- **第3天**: 交易列表 + 统计报表迁移
- **第4天**: 分类管理 + 测试优化
- **第5天**: 部署上线 + 验收确认

**总计**: 5个工作日完成完整迁移