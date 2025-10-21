import { NextRequest } from 'next/server'
import { createServerSupabaseClient, getUserFromRequest, createApiResponse, createErrorResponse } from '@/lib/supabase-server'

// GET /api/categories/[id]/stats - 获取分类统计信息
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

    // 验证分类是否存在且属于当前用户
    const { data: category, error: categoryError } = await supabase
      .from('categories')
      .select('id')
      .eq('id', params.id)
      .eq('user_id', userId)
      .single()

    if (categoryError || !category) {
      return createErrorResponse('分类不存在', 404)
    }

    // 获取该分类的支出统计
    const { data: expenses, error } = await supabase
      .from('expenses')
      .select('amount, created_at')
      .eq('user_id', userId)
      .eq('category_id', params.id)

    if (error) {
      console.error('获取分类统计失败:', error)
      return createErrorResponse('获取分类统计失败')
    }

    const totalExpenses = expenses?.length || 0
    const totalAmount = expenses?.reduce((sum, expense) => sum + expense.amount, 0) || 0
    const lastUsed = expenses?.length > 0 
      ? new Date(Math.max(...expenses.map(e => new Date(e.created_at).getTime())))
      : null

    return createApiResponse({
      totalExpenses,
      totalAmount,
      lastUsed
    })

  } catch (error) {
    console.error('API Error:', error)
    return createErrorResponse('服务器内部错误', 500)
  }
}