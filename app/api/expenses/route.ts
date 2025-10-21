import { NextRequest } from 'next/server'
import { createServerSupabaseClient, getUserFromRequest, createApiResponse, createErrorResponse } from '@/lib/supabase-server'
import { ExpenseFilters } from '@/lib/expenses'

// GET /api/expenses - 获取支出记录列表
export async function GET(request: NextRequest) {
  try {
    const userId = await getUserFromRequest(request)
    if (!userId) {
      return createErrorResponse('未授权访问', 401)
    }

    const supabase = createServerSupabaseClient()
    const { searchParams } = new URL(request.url)
    
    // 解析查询参数
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const categoryId = searchParams.get('categoryId')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const sortBy = searchParams.get('sortBy') || 'date'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    // 构建查询
    let query = supabase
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
      .eq('user_id', userId)

    // 添加过滤条件
    if (categoryId) {
      query = query.eq('category_id', categoryId)
    }

    if (startDate) {
      query = query.gte('date', startDate)
    }

    if (endDate) {
      query = query.lte('date', endDate)
    }

    // 添加排序
    const orderColumn = sortBy === 'amount' ? 'amount' : 'date'
    const ascending = sortOrder === 'asc'
    query = query.order(orderColumn, { ascending })
    
    // 如果按日期排序，添加创建时间作为次要排序
    if (sortBy !== 'amount') {
      query = query.order('created_at', { ascending: false })
    }

    // 添加分页
    const from = (page - 1) * limit
    const to = from + limit - 1
    query = query.range(from, to)

    const { data: expenses, error, count } = await query

    if (error) {
      console.error('获取支出记录失败:', error)
      return createErrorResponse('获取支出记录失败')
    }

    // 获取总数（用于分页）
    const { count: totalCount } = await supabase
      .from('expenses')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)

    return createApiResponse({
      expenses: expenses || [],
      pagination: {
        page,
        limit,
        total: totalCount || 0,
        totalPages: Math.ceil((totalCount || 0) / limit)
      }
    })

  } catch (error) {
    console.error('API Error:', error)
    return createErrorResponse('服务器内部错误', 500)
  }
}

// POST /api/expenses - 创建新支出记录
export async function POST(request: NextRequest) {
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

    // 创建支出记录
    const { data: expense, error } = await supabase
      .from('expenses')
      .insert({
        amount: parseFloat(amount),
        description: description || '',
        category_id,
        date,
        user_id: userId
      })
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
      console.error('创建支出记录失败:', error)
      return createErrorResponse('创建支出记录失败')
    }

    return createApiResponse(expense, 201)

  } catch (error) {
    console.error('API Error:', error)
    return createErrorResponse('服务器内部错误', 500)
  }
}