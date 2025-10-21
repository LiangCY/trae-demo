# 记账软件 - Next.js + TypeScript

这是一个基于 Next.js 14 和 TypeScript 构建的现代记账应用，支持支出跟踪、分类管理、数据统计和导出功能。

## 技术栈

- **框架**: Next.js 14 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **数据库**: Supabase
- **状态管理**: Zustand
- **UI 组件**: Radix UI
- **图表**: Recharts
- **部署**: Vercel

## 功能特性

- 📊 支出记录和分类管理
- 📈 数据统计和可视化图表
- 🎨 自定义分类颜色
- 📱 响应式设计，支持移动端
- 🌙 深色/浅色主题切换
- 📤 数据导出功能
- 🔐 用户认证和数据安全

## 开发环境设置

1. 克隆项目
```bash
git clone <repository-url>
cd trae-demo
```

2. 安装依赖
```bash
pnpm install
```

3. 环境配置
```bash
cp .env.example .env.local
```
根据 `SUPABASE_SETUP.md` 配置 Supabase 相关环境变量。

4. 启动开发服务器
```bash
pnpm dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

## 可用脚本

- `pnpm dev` - 启动开发服务器
- `pnpm build` - 构建生产版本
- `pnpm start` - 启动生产服务器
- `pnpm lint` - 运行 ESLint 检查

## 项目结构

```
├── app/                 # Next.js App Router 页面
├── components/          # React 组件
│   ├── ui/             # 基础 UI 组件
│   ├── auth/           # 认证相关组件
│   ├── expense/        # 支出管理组件
│   └── stats/          # 统计图表组件
├── lib/                # 工具函数和配置
├── hooks/              # 自定义 React Hooks
├── types/              # TypeScript 类型定义
└── database/           # 数据库脚本
```
