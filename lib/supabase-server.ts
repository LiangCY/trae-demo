import { createClient } from '@supabase/supabase-js'

// 服务端 Supabase 客户端，使用 service role key
export const createServerSupabaseClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Missing Supabase environment variables for server client')
  }

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })
}

// 从请求头中获取用户 ID（通过 JWT token）
export const getUserFromRequest = async (request: Request): Promise<string | null> => {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null
    }

    const token = authHeader.substring(7)
    
    // 使用客户端 Supabase 验证 token
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('Missing Supabase environment variables')
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey)
    const { data: { user }, error } = await supabase.auth.getUser(token)
    
    if (error || !user) {
      return null
    }

    return user.id
  } catch (error) {
    console.error('Error getting user from request:', error)
    return null
  }
}

// API 响应辅助函数
export const createApiResponse = (data: any, status: number = 200) => {
  return Response.json(data, { status })
}

export const createErrorResponse = (message: string, status: number = 400) => {
  return Response.json({ error: message }, { status })
}