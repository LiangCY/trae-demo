# Next.js 迁移技术架构文档

## 1. 架构设计

```mermaid
graph TD
    A[用户浏览器] --> B[Next.js 应用]
    B --> C[App Router 文件系统路由]
    B --> D[React 组件层]
    B --> E[Zustand 状态管理]
    B --> F[Tailwind CSS 样式]
    
    subgraph "前端层"
        B
        C
        D
        E
        F
    end
    
    subgraph "Next.js 特性"
        G[服务端渲染 SSR]
        H[静态生成 SSG]
        I[客户端渲染 CSR]
    end
    
    B --> G
    B --> H
    B --> I
```

## 2. 技术描述

- 前端：Next.js@14 + React@18 + TypeScript@5 + Tailwind CSS@3
- 状态管理：Zustand@5
- 图表库：Recharts@3
- 图标库：Lucide React@0.511
- 通知组件：Sonner@2
- 构建工具：Next.js 内置 Turbopack

## 3. 路由定义

### 3.1 当前 React Router 路由映射

| 当前路由 | Next.js App Router 路径 | 页面用途 |
|----------|------------------------|----------|
| / | /app/page.tsx | 首页，显示收支概览和快速记账入口 |
| /add | /app/add/page.tsx | 记账页面，收支录入表单 |
| /transactions | /app/transactions/page.tsx | 交易列表页面，历史记录查看 |
| /statistics | /app/statistics/page.tsx | 统计报表页面，收支统计图表 |
| /categories | /app/categories/page.tsx | 分类管理页面，收支分类设置 |

### 3.2 Next.js 文件系统路由结构

```
app/
├── layout.tsx                 # 根布局组件
├── page.tsx                   # 首页 (/)
├── add/
│   └── page.tsx              # 记账页面 (/add)
├── transactions/
│   └── page.tsx              # 交易列表 (/transactions)
├── statistics/
│   └── page.tsx              # 统计报表 (/statistics)
├── categories/
│   └── page.tsx              # 分类管理 (/categories)
├── globals.css               # 全局样式
└── not-found.tsx             # 404 页面
```

## 4. 组件迁移策略

### 4.1 核心组件迁移

| 组件名称 | 当前位置 | 迁移后位置 | 迁移说明 |
|----------|----------|------------|----------|
| BottomNavigation | /src/components/ | /components/ | 保持组件逻辑不变，更新导航链接为 Next.js Link |
| Empty | /src/components/ | /components/ | 无需修改，直接迁移 |
| 页面组件 | /src/pages/ | /app/*/page.tsx | 转换为 Next.js 页面组件格式 |

### 4.2 状态管理迁移

- **Zustand Store**: 完全保持不变，Next.js 完全兼容 Zustand
- **类型定义**: /src/types/ → /types/，保持所有接口定义不变
- **工具函数**: /src/lib/ → /lib/，保持工具函数不变

### 4.3 样式迁移

- **Tailwind CSS**: 配置文件需要更新路径扫描
- **全局样式**: /src/index.css → /app/globals.css
- **组件样式**: 保持所有 Tailwind 类名不变

## 5. 迁移实施计划

### 5.1 第一阶段：项目初始化

1. 创建新的 Next.js 项目结构
2. 配置 TypeScript 和 Tailwind CSS
3. 安装必要依赖包

### 5.2 第二阶段：核心功能迁移

1. 迁移类型定义和状态管理
2. 创建根布局组件
3. 迁移底部导航组件

### 5.3 第三阶段：页面组件迁移

1. 迁移首页组件
2. 迁移记账页面组件
3. 迁移交易列表组件
4. 迁移统计报表组件
5. 迁移分类管理组件

### 5.4 第四阶段：优化和测试

1. 性能优化配置
2. SEO 优化设置
3. 功能完整性测试
4. 用户体验验证

## 6. 关键迁移要点

### 6.1 路由导航更新

```typescript
// 当前 React Router
import { useNavigate } from 'react-router-dom';
const navigate = useNavigate();
navigate('/add');

// Next.js App Router
import { useRouter } from 'next/navigation';
const router = useRouter();
router.push('/add');
```

### 6.2 Link 组件更新

```typescript
// 当前 React Router
import { Link } from 'react-router-dom';
<Link to="/add">添加记录</Link>

// Next.js
import Link from 'next/link';
<Link href="/add">添加记录</Link>
```

### 6.3 客户端状态保持

```typescript
// 确保 Zustand store 在客户端正确初始化
'use client';

import { useAccountingStore } from '@/store/useAccountingStore';
```

## 7. 性能优化配置

### 7.1 Next.js 配置

```javascript
// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    turbo: {
      rules: {
        '*.svg': {
          loaders: ['@svgr/webpack'],
          as: '*.js',
        },
      },
    },
  },
  images: {
    domains: [],
  },
};

module.exports = nextConfig;
```

### 7.2 Tailwind 配置更新

```javascript
// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
```

## 8. 兼容性保证

### 8.1 功能完整性

- ✅ 所有记账功能保持不变
- ✅ 数据结构和状态管理逻辑不变
- ✅ UI 组件和样式完全一致
- ✅ 用户交互体验保持原有水平

### 8.2 性能提升

- 🚀 服务端渲染提升首屏加载速度
- 🚀 自动代码分割优化包体积
- 🚀 图片优化和懒加载
- 🚀 更好的 SEO 支持

### 8.3 开发体验

- 🛠️ 更快的热重载
- 🛠️ 更好的 TypeScript 支持
- 🛠️ 内置性能分析工具
- 🛠️ 更简单的部署流程

## 9. 迁移验收标准

1. **功能完整性**: 所有原有功能正常工作
2. **UI 一致性**: 界面外观与原项目完全一致
3. **性能指标**: 首屏加载时间不超过 2 秒
4. **响应式设计**: 在各种设备上正常显示
5. **数据持久化**: 本地存储功能正常
6. **路由导航**: 所有页面跳转正常
7. **状态管理**: Zustand 状态在页面间正确共享
8. **图表展示**: Recharts 图表正常渲染

## 10. 风险评估与应对

### 10.1 潜在风险

- **依赖兼容性**: 某些包可能与 Next.js 不完全兼容
- **SSR 问题**: 客户端状态可能在服务端渲染时出现问题
- **路由差异**: App Router 与 React Router 的行为差异

### 10.2 应对策略

- **渐进迁移**: 逐个页面迁移，确保每个阶段都可回滚
- **充分测试**: 每个功能模块都进行详细测试
- **备份方案**: 保留原项目作为备份，确保可以快速回滚
- **文档记录**: 详细记录迁移过程中的问题和解决方案