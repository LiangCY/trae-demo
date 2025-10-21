import { NextRequest } from 'next/server'
import { createServerSupabaseClient, getUserFromRequest, createApiResponse, createErrorResponse } from '@/lib/supabase-server'

// GET /api/categories - 获取分类列表
export async function GET(request: NextRequest) {
  try {
    const userId = await getUserFromRequest(request)
    if (!userId) {
      return createErrorResponse('未授权访问', 401)
    }

    const supabase = createServerSupabaseClient()
    const { data: categories, error } = await supabase
      .from('categories')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })

    if (error) {
      console.error('获取分类失败:', error)
      return createErrorResponse('获取分类失败')
    }

    return createApiResponse(categories || [])

  } catch (error) {
    console.error('API Error:', error)
    return createErrorResponse('服务器内部错误', 500)
  }
}

// POST /api/categories - 创建新分类
export async function POST(request: NextRequest) {
  try {
    const userId = await getUserFromRequest(request)
    if (!userId) {
      return createErrorResponse('未授权访问', 401)
    }

    const body = await request.json()
    const { name, color, icon } = body

    // 验证必填字段
    if (!name || !color) {
      return createErrorResponse('分类名称和颜色为必填项')
    }

    const supabase = createServerSupabaseClient()

    // 检查分类名称是否已存在
    const { data: existingCategory } = await supabase
      .from('categories')
      .select('id')
      .eq('user_id', userId)
      .eq('name', name)
      .single()

    if (existingCategory) {
      return createErrorResponse('分类名称已存在')
    }

    // 创建分类
    const { data: category, error } = await supabase
      .from('categories')
      .insert({
        name,
        color,
        icon: icon || null,
        user_id: userId
      })
      .select()
      .single()

    if (error) {
      console.error('创建分类失败:', error)
      return createErrorResponse('创建分类失败')
    }

    return createApiResponse(category, 201)

  } catch (error) {
    console.error('API Error:', error)
    return createErrorResponse('服务器内部错误', 500)
  }
}