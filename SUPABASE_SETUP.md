# Supabase 认证系统配置指南

本项目已集成 Supabase 作为后端认证系统，替换了原来的 localStorage 实现。

## 🚀 快速开始

### 1. 创建 Supabase 项目

1. 访问 [Supabase](https://supabase.com)
2. 注册账户并创建新项目
3. 等待项目初始化完成

### 2. 获取项目配置

在 Supabase 项目仪表板中：

1. 进入 **Settings** → **API**
2. 复制以下信息：
   - `Project URL`
   - `anon public` key
   - `service_role` key (可选，用于服务端操作)

### 3. 配置环境变量

1. 复制 `.env.example` 文件为 `.env.local`：
   ```bash
   cp .env.example .env.local
   ```

2. 编辑 `.env.local` 文件，填入您的 Supabase 配置：
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```

### 4. 配置认证设置

在 Supabase 仪表板中：

1. 进入 **Authentication** → **Settings**
2. 配置以下设置：
   - **Site URL**: `http://localhost:3000` (开发环境)
   - **Redirect URLs**: 添加您的域名
   - 启用 **Email confirmations** (可选)

### 5. 启动项目

```bash
npm run dev
```

## 🔧 功能特性

### ✅ 已实现功能

- ✅ 邮箱密码注册
- ✅ 邮箱密码登录
- ✅ 安全登出
- ✅ 会话管理
- ✅ 认证状态持久化
- ✅ 用户信息管理
- ✅ 错误处理和中文提示

### 🔄 认证流程

1. **注册**: 用户提供邮箱、密码和用户名
2. **登录**: 使用邮箱和密码登录
3. **会话**: 自动管理用户会话和令牌刷新
4. **登出**: 清除会话和本地状态

### 📁 相关文件

- `lib/supabase.ts` - Supabase 客户端配置
- `lib/supabase-auth.ts` - 认证服务实现
- `lib/store.ts` - 状态管理 (已更新)
- `components/auth/login-form.tsx` - 登录表单 (已更新)
- `components/auth/auth-guard.tsx` - 路由保护 (已更新)
- `components/profile/profile-page.tsx` - 个人资料页面 (已更新)

## 🔒 安全特性

- **密码加密**: Supabase 自动处理密码哈希
- **JWT 令牌**: 安全的会话管理
- **自动刷新**: 令牌自动刷新机制
- **HTTPS**: 所有通信都通过 HTTPS
- **行级安全**: 可配置数据库行级安全策略

## 🛠️ 高级配置

### 邮箱验证

如需启用邮箱验证：

1. 在 Supabase 仪表板中启用 **Email confirmations**
2. 配置邮件模板
3. 用户注册后需要验证邮箱才能登录

### 密码重置

已实现密码重置功能，可通过以下方式使用：

```typescript
import { supabaseAuthService } from '@/lib/supabase-auth'

await supabaseAuthService.resetPassword('user@example.com')
```

### 用户信息更新

```typescript
await supabaseAuthService.updateUser({
  username: 'new-username',
  email: 'new-email@example.com'
})
```

## 🐛 故障排除

### 常见问题

1. **环境变量未生效**
   - 确保 `.env.local` 文件在项目根目录
   - 重启开发服务器

2. **认证失败**
   - 检查 Supabase URL 和密钥是否正确
   - 确认项目状态正常

3. **邮箱格式错误**
   - 确保输入有效的邮箱地址
   - 检查邮箱验证逻辑

### 调试模式

在开发环境中，可以在浏览器控制台查看详细的错误信息。

## 📚 更多资源

- [Supabase 文档](https://supabase.com/docs)
- [Supabase Auth 指南](https://supabase.com/docs/guides/auth)
- [Next.js 集成指南](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)