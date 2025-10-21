import { apiClient } from './api-client'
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
  /**
   * 获取支出记录列表
   */
  async getExpenses(
    filters: ExpenseFilters = {},
    page: number = 1,
    limit: number = 20
  ): Promise<ExpenseListResponse> {
    const params: Record<string, string> = {
      page: page.toString(),
      limit: limit.toString()
    }

    // 添加过滤参数
    if (filters.categoryId) {
      params.categoryId = filters.categoryId
    }
    if (filters.startDate) {
      params.startDate = filters.startDate
    }
    if (filters.endDate) {
      params.endDate = filters.endDate
    }
    if (filters.sortBy) {
      params.sortBy = filters.sortBy
    }
    if (filters.sortOrder) {
      params.sortOrder = filters.sortOrder
    }

    return apiClient.get<ExpenseListResponse>('/expenses', params)
  }

  /**
   * 根据ID获取单个支出记录
   */
  async getExpenseById(id: string): Promise<Expense | null> {
    try {
      return await apiClient.get<Expense>(`/expenses/${id}`)
    } catch (error) {
      if (error instanceof Error && error.message.includes('404')) {
        return null
      }
      throw error
    }
  }

  /**
   * 创建新支出记录
   */
  async createExpense(expenseData: ExpenseFormData): Promise<Expense> {
    return apiClient.post<Expense>('/expenses', expenseData)
  }

  /**
   * 更新支出记录
   */
  async updateExpense(id: string, expenseData: ExpenseFormData): Promise<Expense> {
    return apiClient.put<Expense>(`/expenses/${id}`, expenseData)
  }

  /**
   * 删除支出记录
   */
  async deleteExpense(id: string): Promise<void> {
    await apiClient.delete(`/expenses/${id}`)
  }

  /**
   * 获取支出统计信息
   */
  async getExpenseStats(
    startDate?: string,
    endDate?: string,
    categoryId?: string
  ): Promise<ExpenseStats> {
    const params: Record<string, string> = {}
    
    if (startDate) params.startDate = startDate
    if (endDate) params.endDate = endDate
    if (categoryId) params.categoryId = categoryId

    return apiClient.get<ExpenseStats>('/expenses/stats', params)
  }

  /**
   * 批量删除支出记录
   */
  async batchDeleteExpenses(ids: string[]): Promise<void> {
    await apiClient.post('/expenses/batch-delete', { ids })
  }

  /**
   * 导出支出数据
   */
  async exportExpenses(
    format: 'csv' | 'json' = 'csv',
    filters: ExpenseFilters = {}
  ): Promise<Blob> {
    const params: Record<string, string> = {
      format,
      ...Object.fromEntries(
        Object.entries(filters).map(([key, value]) => [key, String(value)])
      )
    }

    const response = await fetch(`/api/expenses/export?${new URLSearchParams(params)}`, {
      headers: {
        Authorization: `Bearer ${await this.getAuthToken()}`
      }
    })

    if (!response.ok) {
      throw new Error('导出失败')
    }

    return response.blob()
  }

  private async getAuthToken(): Promise<string | null> {
    // 这里需要从认证系统获取 token
    // 暂时返回 null，实际实现时需要从 supabase auth 获取
    return null
  }
}

// 导出单例实例
export const expenseService = new ExpenseService()