import { NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createApiResponse, createErrorResponse } from '@/lib/supabase-server'

// POST /api/auth/logout - 用户登出
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return createErrorResponse('未提供认证令牌', 401)
    }

    const token = authHeader.substring(7)
    
    // 使用客户端 Supabase 进行登出
    const clientSupabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    // 设置会话
    await clientSupabase.auth.setSession({
      access_token: token,
      refresh_token: '' // 登出时不需要 refresh token
    })

    const { error } = await clientSupabase.auth.signOut()

    if (error) {
      console.error('登出失败:', error)
      return createErrorResponse('登出失败，请重试')
    }

    return createApiResponse({ message: '登出成功' })

  } catch (error) {
    console.error('API Error:', error)
    return createErrorResponse('服务器内部错误', 500)
  }
}