import { NextRequest } from 'next/server'
import { createServerSupabaseClient, getUserFromRequest, createApiResponse, createErrorResponse } from '@/lib/supabase-server'

// GET /api/categories/check-name - 检查分类名称是否可用
export async function GET(request: NextRequest) {
  try {
    const userId = await getUserFromRequest(request)
    if (!userId) {
      return createErrorResponse('未授权访问', 401)
    }

    const { searchParams } = new URL(request.url)
    const name = searchParams.get('name')
    const excludeId = searchParams.get('excludeId')

    if (!name) {
      return createErrorResponse('分类名称不能为空')
    }

    const supabase = createServerSupabaseClient()
    
    let query = supabase
      .from('categories')
      .select('id')
      .eq('user_id', userId)
      .eq('name', name)

    if (excludeId) {
      query = query.neq('id', excludeId)
    }

    const { data } = await query.single()
    
    return createApiResponse({ available: !data })

  } catch (error) {
    console.error('API Error:', error)
    return createErrorResponse('服务器内部错误', 500)
  }
}