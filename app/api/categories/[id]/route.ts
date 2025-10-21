import { NextRequest } from 'next/server'
import { createServerSupabaseClient, getUserFromRequest, createApiResponse, createErrorResponse } from '@/lib/supabase-server'

// GET /api/categories/[id] - 获取单个分类
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getUserFromRequest(request)
    if (!userId) {
      return createErrorResponse('未授权访问', 401)
    }

    const supabase = createServerSupabaseClient()
    const { data: category, error } = await supabase
      .from('categories')
      .select('*')
      .eq('id', params.id)
      .eq('user_id', userId)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return createErrorResponse('分类不存在', 404)
      }
      console.error('获取分类失败:', error)
      return createErrorResponse('获取分类失败')
    }

    return createApiResponse(category)

  } catch (error) {
    console.error('API Error:', error)
    return createErrorResponse('服务器内部错误', 500)
  }
}

// PUT /api/categories/[id] - 更新分类
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // 验证分类是否存在且属于当前用户
    const { data: existingCategory, error: existingError } = await supabase
      .from('categories')
      .select('id')
      .eq('id', params.id)
      .eq('user_id', userId)
      .single()

    if (existingError || !existingCategory) {
      return createErrorResponse('分类不存在', 404)
    }

    // 检查新名称是否与其他分类冲突
    const { data: nameConflict } = await supabase
      .from('categories')
      .select('id')
      .eq('user_id', userId)
      .eq('name', name)
      .neq('id', params.id)
      .single()

    if (nameConflict) {
      return createErrorResponse('分类名称已存在')
    }

    // 更新分类
    const { data: category, error } = await supabase
      .from('categories')
      .update({
        name,
        color,
        icon: icon || null,
        updated_at: new Date().toISOString()
      })
      .eq('id', params.id)
      .eq('user_id', userId)
      .select()
      .single()

    if (error) {
      console.error('更新分类失败:', error)
      return createErrorResponse('更新分类失败')
    }

    return createApiResponse(category)

  } catch (error) {
    console.error('API Error:', error)
    return createErrorResponse('服务器内部错误', 500)
  }
}

// DELETE /api/categories/[id] - 删除分类
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getUserFromRequest(request)
    if (!userId) {
      return createErrorResponse('未授权访问', 401)
    }

    const supabase = createServerSupabaseClient()

    // 验证分类是否存在且属于当前用户
    const { data: existingCategory, error: existingError } = await supabase
      .from('categories')
      .select('id')
      .eq('id', params.id)
      .eq('user_id', userId)
      .single()

    if (existingError || !existingCategory) {
      return createErrorResponse('分类不存在', 404)
    }

    // 检查是否有关联的支出记录
    const { data: expenses, error: expenseError } = await supabase
      .from('expenses')
      .select('id')
      .eq('category_id', params.id)
      .limit(1)

    if (expenseError) {
      console.error('检查关联支出失败:', expenseError)
      return createErrorResponse('检查关联支出失败')
    }

    if (expenses && expenses.length > 0) {
      return createErrorResponse('无法删除有关联支出记录的分类')
    }

    // 删除分类
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', params.id)
      .eq('user_id', userId)

    if (error) {
      console.error('删除分类失败:', error)
      return createErrorResponse('删除分类失败')
    }

    return createApiResponse({ message: '分类已删除' })

  } catch (error) {
    console.error('API Error:', error)
    return createErrorResponse('服务器内部错误', 500)
  }
}