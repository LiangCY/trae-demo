import { NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createServerSupabaseClient, createApiResponse, createErrorResponse } from '@/lib/supabase-server'

// POST /api/auth/login - 用户登录
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return createErrorResponse('邮箱和密码为必填项')
    }

    const supabase = createServerSupabaseClient()
    
    // 使用客户端 Supabase 进行认证（因为需要返回 session）
    const clientSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    const { data, error } = await clientSupabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) {
      return createErrorResponse(getErrorMessage(error))
    }

    if (data.user) {
      const user = {
        id: data.user.id,
        email: data.user.email!,
        username: data.user.user_metadata?.username || data.user.email!.split('@')[0],
        created_at: data.user.created_at
      }
      
      return createApiResponse({ 
        user,
        session: data.session
      })
    }

    return createErrorResponse('登录失败，请重试')

  } catch (error) {
    console.error('API Error:', error)
    return createErrorResponse('服务器内部错误', 500)
  }
}

// 错误消息转换函数
function getErrorMessage(error: any): string {
  const message = error.message?.toLowerCase() || ''
  
  // 网络相关错误
  if (message.includes('fetch') || message.includes('network')) {
    return '网络连接失败，请检查网络后重试'
  }
  
  // 认证相关错误
  if (message.includes('invalid_credentials') || message.includes('invalid login credentials')) {
    return '邮箱或密码错误，请检查后重试'
  }
  
  if (message.includes('email not confirmed')) {
    return '请先验证邮箱后再登录'
  }
  
  if (message.includes('too many requests')) {
    return '登录尝试过于频繁，请稍后再试'
  }
  
  // 邮箱格式错误
  if (message.includes('invalid email') || message.includes('email')) {
    return '邮箱格式不正确'
  }
  
  // 密码相关错误
  if (message.includes('password')) {
    return '密码格式不正确'
  }
  
  // 服务器错误
  if (message.includes('internal') || message.includes('server')) {
    return '服务器暂时不可用，请稍后重试'
  }
  
  // 默认错误处理
  switch (error.message) {
    case 'Invalid login credentials':
      return '邮箱或密码错误'
    case 'Email not confirmed':
      return '请先验证邮箱'
    case 'Invalid email or password':
      return '邮箱或密码错误'
    default:
      return error.message || '登录失败，请重试'
  }
}