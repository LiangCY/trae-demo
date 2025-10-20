import { createClient, SupabaseClient } from '@supabase/supabase-js'

// 获取环境变量
export const getSupabaseConfig = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xyzcompany.supabase.co'
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh5emNvbXBhbnkiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTY0NTEyMzQ1NiwiZXhwIjoxOTYwNjk5NDU2fQ.abc123def456ghi789jkl012mno345pqr678stu901vwx234yz'
  
  // 检查是否使用了占位符配置
  const isPlaceholderConfig = supabaseUrl.includes('xyzcompany') || supabaseAnonKey.includes('abc123def456')
  
  return {
    supabaseUrl,
    supabaseAnonKey,
    isConfigured: !isPlaceholderConfig
  }
}

// 导出配置状态，供其他模块检查
export const isSupabaseConfigured = getSupabaseConfig().isConfigured

// 延迟初始化 Supabase 客户端
let _supabase: SupabaseClient | null = null

export const getSupabaseClient = (): SupabaseClient => {
  if (!_supabase) {
    const config = getSupabaseConfig()
    _supabase = createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      }
    })
  }
  return _supabase
}

// 为了向后兼容，保留 supabase 导出
export const supabase = new Proxy({} as SupabaseClient, {
  get(target, prop) {
    return getSupabaseClient()[prop as keyof SupabaseClient]
  }
})

// 用户类型定义
export interface User {
  id: string;
  email: string;
  username?: string;
  created_at: string;
}

// 认证状态类型
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}