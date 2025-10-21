import { NextRequest } from 'next/server'
import { createServerSupabaseClient, getUserFromRequest, createApiResponse, createErrorResponse } from '@/lib/supabase-server'

// GET /api/expenses/[id] - 获取单个支出记录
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
    const { data: expense, error } = await supabase
      .from('expenses')
      .select(`
        *,
        categories (
          id,
          name,
          color,
          icon
        )
      `)
      .eq('id', params.id)
      .eq('user_id', userId)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return createErrorResponse('支出记录不存在', 404)
      }
      console.error('获取支出记录失败:', error)
      return createErrorResponse('获取支出记录失败')
    }

    return createApiResponse(expense)

  } catch (error) {
    console.error('API Error:', error)
    return createErrorResponse('服务器内部错误', 500)
  }
}

// PUT /api/expenses/[id] - 更新支出记录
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
    const { amount, description, category_id, date } = body

    // 验证必填字段
    if (!amount || !category_id || !date) {
      return createErrorResponse('金额、分类和日期为必填项')
    }

    if (amount <= 0) {
      return createErrorResponse('金额必须大于0')
    }

    const supabase = createServerSupabaseClient()

    // 验证支出记录是否存在且属于当前用户
    const { data: existingExpense, error: existingError } = await supabase
      .from('expenses')
      .select('id')
      .eq('id', params.id)
      .eq('user_id', userId)
      .single()

    if (existingError || !existingExpense) {
      return createErrorResponse('支出记录不存在', 404)
    }

    // 验证分类是否存在且属于当前用户
    const { data: category, error: categoryError } = await supabase
      .from('categories')
      .select('id')
      .eq('id', category_id)
      .eq('user_id', userId)
      .single()

    if (categoryError || !category) {
      return createErrorResponse('分类不存在或无权访问')
    }

    // 更新支出记录
    const { data: expense, error } = await supabase
      .from('expenses')
      .update({
        amount: parseFloat(amount),
        description: description || '',
        category_id,
        date,
        updated_at: new Date().toISOString()
      })
      .eq('id', params.id)
      .eq('user_id', userId)
      .select(`
        *,
        categories (
          id,
          name,
          color,
          icon
        )
      `)
      .single()

    if (error) {
      console.error('更新支出记录失败:', error)
      return createErrorResponse('更新支出记录失败')
    }

    return createApiResponse(expense)

  } catch (error) {
    console.error('API Error:', error)
    return createErrorResponse('服务器内部错误', 500)
  }
}

// DELETE /api/expenses/[id] - 删除支出记录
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

    // 验证支出记录是否存在且属于当前用户
    const { data: existingExpense, error: existingError } = await supabase
      .from('expenses')
      .select('id')
      .eq('id', params.id)
      .eq('user_id', userId)
      .single()

    if (existingError || !existingExpense) {
      return createErrorResponse('支出记录不存在', 404)
    }

    // 删除支出记录
    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', params.id)
      .eq('user_id', userId)

    if (error) {
      console.error('删除支出记录失败:', error)
      return createErrorResponse('删除支出记录失败')
    }

    return createApiResponse({ message: '支出记录已删除' })

  } catch (error) {
    console.error('API Error:', error)
    return createErrorResponse('服务器内部错误', 500)
  }
}