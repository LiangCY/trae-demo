import { getSupabaseClient } from './supabase'
import { Expense, ExpenseFormData } from '@/types/expense'

export interface ExpenseFilters {
  categoryId?: string
  startDate?: string
  endDate?: string
  sortBy?: 'date' | 'amount'
  sortOrder?: 'asc' | 'desc'
}

export interface ExpensePagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ExpenseListResponse {
  expenses: Expense[]
  pagination: ExpensePagination
}

export interface ExpenseStats {
  totalAmount: number
  totalCount: number
  categoryStats: CategoryStat[]
  monthlyStats: MonthlyStat[]
  recentExpenses: Expense[]
}

export interface CategoryStat {
  categoryId: string
  categoryName: string
  categoryColor: string
  categoryIcon?: string
  totalAmount: number
  count: number
  percentage: number
}

export interface MonthlyStat {
  period: string
  year: number
  month: number
  totalAmount: number
  count: number
}

export class ExpenseService {
  private supabase = getSupabaseClient()

  /**
   * 获取支出记录列表
   */
  async getExpenses(
    filters: ExpenseFilters = {},
    page: number = 1,
    limit: number = 20
  ): Promise<ExpenseListResponse> {
    const { data: { user } } = await this.supabase.auth.getUser()
    
    if (!user) {
      throw new Error('用户未登录')
    }

    // 构建查询
    let query = this.supabase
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
      .eq('user_id', user.id)

    // 添加过滤条件
    if (filters.categoryId) {
      query = query.eq('category_id', filters.categoryId)
    }

    if (filters.startDate) {
      query = query.gte('date', filters.startDate)
    }

    if (filters.endDate) {
      query = query.lte('date', filters.endDate)
    }

    // 添加排序
    const orderColumn = filters.sortBy === 'amount' ? 'amount' : 'date'
    const ascending = filters.sortOrder === 'asc'
    query = query.order(orderColumn, { ascending })
    
    // 如果按日期排序，添加创建时间作为次要排序
    if (filters.sortBy !== 'amount') {
      query = query.order('created_at', { ascending: false })
    }

    // 添加分页
    const from = (page - 1) * limit
    const to = from + limit - 1
    query = query.range(from, to)

    const { data: expenses, error } = await query

    if (error) {
      console.error('获取支出记录失败:', error)
      throw new Error('获取支出记录失败')
    }

    // 获取总数
    let countQuery = this.supabase
      .from('expenses')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)

    // 应用相同的过滤条件到计数查询
    if (filters.categoryId) {
      countQuery = countQuery.eq('category_id', filters.categoryId)
    }
    if (filters.startDate) {
      countQuery = countQuery.gte('date', filters.startDate)
    }
    if (filters.endDate) {
      countQuery = countQuery.lte('date', filters.endDate)
    }

    const { count: totalCount } = await countQuery

    return {
      expenses: expenses || [],
      pagination: {
        page,
        limit,
        total: totalCount || 0,
        totalPages: Math.ceil((totalCount || 0) / limit)
      }
    }
  }

  /**
   * 根据ID获取单个支出记录
   */
  async getExpenseById(id: string): Promise<Expense | null> {
    const { data: { user } } = await this.supabase.auth.getUser()
    
    if (!user) {
      throw new Error('用户未登录')
    }

    const { data, error } = await this.supabase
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
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return null
      }
      console.error('获取支出记录失败:', error)
      throw new Error('获取支出记录失败')
    }

    return data
  }

  /**
   * 创建新支出记录
   */
  async createExpense(expenseData: ExpenseFormData): Promise<Expense> {
    const { data: { user } } = await this.supabase.auth.getUser()
    
    if (!user) {
      throw new Error('用户未登录')
    }

    // 验证必填字段
    if (!expenseData.amount || expenseData.amount <= 0) {
      throw new Error('支出金额必须大于0')
    }

    if (!expenseData.category_id) {
      throw new Error('请选择支出分类')
    }

    if (!expenseData.date) {
      throw new Error('请选择支出日期')
    }

    // 验证分类是否存在且属于当前用户
    const { data: category, error: categoryError } = await this.supabase
      .from('categories')
      .select('id')
      .eq('id', expenseData.category_id)
      .eq('user_id', user.id)
      .single()

    if (categoryError || !category) {
      throw new Error('选择的分类不存在或无权访问')
    }

    const { data, error } = await this.supabase
      .from('expenses')
      .insert({
        amount: expenseData.amount,
        description: expenseData.description || null,
        category_id: expenseData.category_id,
        date: expenseData.date,
        user_id: user.id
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
      throw new Error('创建支出记录失败')
    }

    return data
  }

  /**
   * 更新支出记录
   */
  async updateExpense(id: string, expenseData: ExpenseFormData): Promise<Expense> {
    const { data: { user } } = await this.supabase.auth.getUser()
    
    if (!user) {
      throw new Error('用户未登录')
    }

    // 验证必填字段
    if (!expenseData.amount || expenseData.amount <= 0) {
      throw new Error('支出金额必须大于0')
    }

    if (!expenseData.category_id) {
      throw new Error('请选择支出分类')
    }

    if (!expenseData.date) {
      throw new Error('请选择支出日期')
    }

    // 检查支出记录是否存在且属于当前用户
    const existingExpense = await this.getExpenseById(id)
    if (!existingExpense) {
      throw new Error('支出记录不存在')
    }

    // 验证分类是否存在且属于当前用户
    const { data: category, error: categoryError } = await this.supabase
      .from('categories')
      .select('id')
      .eq('id', expenseData.category_id)
      .eq('user_id', user.id)
      .single()

    if (categoryError || !category) {
      throw new Error('选择的分类不存在或无权访问')
    }

    const { data, error } = await this.supabase
      .from('expenses')
      .update({
        amount: expenseData.amount,
        description: expenseData.description || null,
        category_id: expenseData.category_id,
        date: expenseData.date,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .eq('user_id', user.id)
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
      throw new Error('更新支出记录失败')
    }

    return data
  }

  /**
   * 删除支出记录
   */
  async deleteExpense(id: string): Promise<void> {
    const { data: { user } } = await this.supabase.auth.getUser()
    
    if (!user) {
      throw new Error('用户未登录')
    }

    // 检查支出记录是否存在且属于当前用户
    const existingExpense = await this.getExpenseById(id)
    if (!existingExpense) {
      throw new Error('支出记录不存在')
    }

    const { error } = await this.supabase
      .from('expenses')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      console.error('删除支出记录失败:', error)
      throw new Error('删除支出记录失败')
    }
  }

  /**
   * 获取支出统计信息
   */
  async getExpenseStats(
    startDate?: string,
    endDate?: string
  ): Promise<ExpenseStats> {
    const { data: { user } } = await this.supabase.auth.getUser()
    
    if (!user) {
      throw new Error('用户未登录')
    }

    // 构建基础查询条件
    let baseQuery = this.supabase
      .from('expenses')
      .select('*')
      .eq('user_id', user.id)

    if (startDate) {
      baseQuery = baseQuery.gte('date', startDate)
    }

    if (endDate) {
      baseQuery = baseQuery.lte('date', endDate)
    }

    const { data: expenses, error: expensesError } = await baseQuery

    if (expensesError) {
      console.error('获取支出数据失败:', expensesError)
      throw new Error('获取支出数据失败')
    }

    const totalAmount = expenses?.reduce((sum, expense) => sum + parseFloat(expense.amount), 0) || 0
    const totalCount = expenses?.length || 0

    // 获取分类统计
    const { data: categoryStats, error: categoryError } = await this.supabase
      .from('expenses')
      .select(`
        category_id,
        amount,
        categories (
          id,
          name,
          color,
          icon
        )
      `)
      .eq('user_id', user.id)
      .gte('date', startDate || '1900-01-01')
      .lte('date', endDate || '2100-12-31')

    if (categoryError) {
      console.error('获取分类统计失败:', categoryError)
      throw new Error('获取分类统计失败')
    }

    // 处理分类统计数据
    const categoryStatsMap = new Map()
    categoryStats?.forEach(expense => {
      const categoryId = expense.category_id
      const amount = parseFloat(expense.amount)
      const category = Array.isArray(expense.categories) ? expense.categories[0] : expense.categories

      if (categoryStatsMap.has(categoryId)) {
        const existing = categoryStatsMap.get(categoryId)
        existing.totalAmount += amount
        existing.count += 1
      } else {
        categoryStatsMap.set(categoryId, {
          categoryId,
          categoryName: category?.name || '未知分类',
          categoryColor: category?.color || '#6B7280',
          categoryIcon: category?.icon,
          totalAmount: amount,
          count: 1,
          percentage: 0
        })
      }
    })

    // 计算百分比
    const categoryStatsArray = Array.from(categoryStatsMap.values())
    categoryStatsArray.forEach(stat => {
      stat.percentage = totalAmount > 0 ? (stat.totalAmount / totalAmount) * 100 : 0
    })

    // 按金额排序
    categoryStatsArray.sort((a, b) => b.totalAmount - a.totalAmount)

    // 处理月度统计
    const monthlyStatsMap = new Map()
    expenses?.forEach(expense => {
      const date = new Date(expense.date)
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      const amount = parseFloat(expense.amount)

      if (monthlyStatsMap.has(key)) {
        const existing = monthlyStatsMap.get(key)
        existing.totalAmount += amount
        existing.count += 1
      } else {
        monthlyStatsMap.set(key, {
          period: key,
          year: date.getFullYear(),
          month: date.getMonth() + 1,
          totalAmount: amount,
          count: 1
        })
      }
    })

    const monthlyStats = Array.from(monthlyStatsMap.values())
      .sort((a, b) => a.period.localeCompare(b.period))

    // 获取最近的支出记录
    const { data: recentExpenses, error: recentError } = await this.supabase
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
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5)

    if (recentError) {
      console.error('获取最近支出失败:', recentError)
    }

    return {
      totalAmount,
      totalCount,
      categoryStats: categoryStatsArray,
      monthlyStats,
      recentExpenses: recentExpenses || []
    }
  }
}

// 导出单例实例
export const expenseService = new ExpenseService()