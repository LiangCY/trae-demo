import { useState, useEffect, useCallback } from 'react'
import { Expense, ExpenseFormData } from '@/types/expense'
import { 
  expenseService, 
  ExpenseFilters, 
  ExpenseListResponse, 
  ExpenseStats 
} from '@/lib/expenses'

export interface UseExpensesReturn {
  expenses: Expense[]
  loading: boolean
  error: string | null
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  createExpense: (data: ExpenseFormData) => Promise<Expense>
  updateExpense: (id: string, data: ExpenseFormData) => Promise<Expense>
  deleteExpense: (id: string) => Promise<void>
  getExpenseById: (id: string) => Expense | undefined
  refreshExpenses: () => Promise<void>
  setFilters: (filters: ExpenseFilters) => void
  setPage: (page: number) => void
  clearError: () => void
}

export function useExpenses(
  initialFilters: ExpenseFilters = {},
  initialPage: number = 1,
  limit: number = 20
): UseExpensesReturn {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState<ExpenseFilters>(initialFilters)
  const [page, setPage] = useState(initialPage)
  const [pagination, setPagination] = useState({
    page: 1,
    limit,
    total: 0,
    totalPages: 0
  })

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const refreshExpenses = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await expenseService.getExpenses(filters, page, limit)
      setExpenses(response.expenses)
      setPagination(response.pagination)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取支出记录失败'
      setError(errorMessage)
      console.error('获取支出记录失败:', err)
    } finally {
      setLoading(false)
    }
  }, [filters, page, limit])

  const createExpense = useCallback(async (data: ExpenseFormData): Promise<Expense> => {
    try {
      setError(null)
      const newExpense = await expenseService.createExpense(data)
      // 如果是第一页，直接添加到列表开头
      if (page === 1) {
        setExpenses(prev => [newExpense, ...prev.slice(0, limit - 1)])
        setPagination(prev => ({
          ...prev,
          total: prev.total + 1,
          totalPages: Math.ceil((prev.total + 1) / limit)
        }))
      } else {
        // 如果不是第一页，刷新数据
        await refreshExpenses()
      }
      return newExpense
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '创建支出记录失败'
      setError(errorMessage)
      throw err
    }
  }, [page, limit, refreshExpenses])

  const updateExpense = useCallback(async (id: string, data: ExpenseFormData): Promise<Expense> => {
    try {
      setError(null)
      const updatedExpense = await expenseService.updateExpense(id, data)
      setExpenses(prev => 
        prev.map(expense => 
          expense.id === id ? updatedExpense : expense
        )
      )
      return updatedExpense
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '更新支出记录失败'
      setError(errorMessage)
      throw err
    }
  }, [])

  const deleteExpense = useCallback(async (id: string): Promise<void> => {
    try {
      setError(null)
      await expenseService.deleteExpense(id)
      setExpenses(prev => prev.filter(expense => expense.id !== id))
      setPagination(prev => ({
        ...prev,
        total: Math.max(0, prev.total - 1),
        totalPages: Math.ceil(Math.max(0, prev.total - 1) / limit)
      }))
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '删除支出记录失败'
      setError(errorMessage)
      throw err
    }
  }, [limit])

  const getExpenseById = useCallback((id: string): Expense | undefined => {
    return expenses.find(expense => expense.id === id)
  }, [expenses])

  const handleSetFilters = useCallback((newFilters: ExpenseFilters) => {
    setFilters(newFilters)
    setPage(1) // 重置到第一页
  }, [])

  const handleSetPage = useCallback((newPage: number) => {
    setPage(newPage)
  }, [])

  useEffect(() => {
    refreshExpenses()
  }, [refreshExpenses])

  return {
    expenses,
    loading,
    error,
    pagination,
    createExpense,
    updateExpense,
    deleteExpense,
    getExpenseById,
    refreshExpenses,
    setFilters: handleSetFilters,
    setPage: handleSetPage,
    clearError
  }
}

// 单个支出记录的Hook
export function useExpense(id: string) {
  const [expense, setExpense] = useState<Expense | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refreshExpense = useCallback(async () => {
    if (!id) return

    try {
      setLoading(true)
      setError(null)
      const data = await expenseService.getExpenseById(id)
      setExpense(data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取支出记录失败'
      setError(errorMessage)
      console.error('获取支出记录失败:', err)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    refreshExpense()
  }, [refreshExpense])

  return {
    expense,
    loading,
    error,
    refreshExpense
  }
}

// 支出统计的Hook
export function useExpenseStats(startDate?: string, endDate?: string) {
  const [stats, setStats] = useState<ExpenseStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refreshStats = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await expenseService.getExpenseStats(startDate, endDate)
      setStats(data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取统计数据失败'
      setError(errorMessage)
      console.error('获取统计数据失败:', err)
    } finally {
      setLoading(false)
    }
  }, [startDate, endDate])

  useEffect(() => {
    refreshStats()
  }, [refreshStats])

  return {
    stats,
    loading,
    error,
    refreshStats
  }
}