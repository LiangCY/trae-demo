import { NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createApiResponse, createErrorResponse } from '@/lib/supabase-server'

// POST /api/auth/register - 用户注册
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, username } = body

    if (!email || !password) {
      return createErrorResponse('邮箱和密码为必填项')
    }

    // 使用客户端 Supabase 进行注册
    const clientSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    const { data, error } = await clientSupabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: username || email.split('@')[0]
        }
      }
    })

    if (error) {
      return createErrorResponse(getErrorMessage(error))
    }

    if (data.user) {
      const user = {
        id: data.user.id,
        email: data.user.email!,
        username: data.user.user_metadata?.username || email.split('@')[0],
        created_at: data.user.created_at
      }
      
      return createApiResponse({ 
        user,
        session: data.session
      }, 201)
    }

    return createErrorResponse('注册失败，请重试')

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
  
  // 用户已存在错误
  if (message.includes('user already registered') || message.includes('already registered')) {
    return '该邮箱已被注册，请使用其他邮箱或直接登录'
  }
  
  // 邮箱格式错误
  if (message.includes('invalid email') || message.includes('unable to validate email')) {
    return '邮箱格式不正确'
  }
  
  // 密码相关错误
  if (message.includes('password should be at least')) {
    return '密码长度至少需要6位字符'
  }
  
  if (message.includes('password')) {
    return '密码格式不符合要求'
  }
  
  // 频率限制错误
  if (message.includes('rate limit') || message.includes('too many')) {
    return '操作过于频繁，请稍后再试'
  }
  
  // 服务器错误
  if (message.includes('internal') || message.includes('server')) {
    return '服务器暂时不可用，请稍后重试'
  }
  
  // 默认错误处理
  switch (error.message) {
    case 'User already registered':
      return '该邮箱已被注册'
    case 'Password should be at least 6 characters':
      return '密码长度至少6位'
    case 'Unable to validate email address: invalid format':
      return '邮箱格式不正确'
    default:
      return error.message || '注册失败，请重试'
  }
}