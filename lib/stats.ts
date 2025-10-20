import { Expense, Category } from '@/types/expense'

export interface CategoryStat {
  categoryId: string
  categoryName: string
  categoryColor: string
  categoryIcon?: string
  totalAmount: number
  count: number
  percentage: number
}

export interface TimePeriodStat {
  period: string
  totalAmount: number
  count: number
  date: Date
}

export interface DailyStat extends TimePeriodStat {
  dayOfWeek: string
}

export interface WeeklyStat extends TimePeriodStat {
  weekNumber: number
  year: number
}

export interface MonthlyStat extends TimePeriodStat {
  month: number
  year: number
}

export type TimeRange = 'day' | 'week' | 'month' | 'year'

export class StatsCalculator {
  /**
   * 计算分类统计
   */
  static calculateCategoryStats(
    expenses: Expense[], 
    categories: Category[]
  ): CategoryStat[] {
    const categoryMap = new Map(categories.map(cat => [cat.id, cat]))
    const statsMap = new Map<string, CategoryStat>()
    
    let totalAmount = 0
    
    // 计算每个分类的统计数据
    expenses.forEach(expense => {
      const category = categoryMap.get(expense.category_id)
      const amount = Number(expense.amount)
      totalAmount += amount
      
      if (statsMap.has(expense.category_id)) {
        const stat = statsMap.get(expense.category_id)!
        stat.totalAmount += amount
        stat.count += 1
      } else {
        statsMap.set(expense.category_id, {
          categoryId: expense.category_id,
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
    const stats = Array.from(statsMap.values())
    stats.forEach(stat => {
      stat.percentage = totalAmount > 0 ? (stat.totalAmount / totalAmount) * 100 : 0
    })
    
    // 按金额排序
    return stats.sort((a, b) => b.totalAmount - a.totalAmount)
  }
  
  /**
   * 计算日统计
   */
  static calculateDailyStats(expenses: Expense[]): DailyStat[] {
    const statsMap = new Map<string, DailyStat>()
    
    expenses.forEach(expense => {
      const date = new Date(expense.date)
      const dateKey = date.toISOString().split('T')[0] // YYYY-MM-DD
      const amount = Number(expense.amount)
      
      if (statsMap.has(dateKey)) {
        const stat = statsMap.get(dateKey)!
        stat.totalAmount += amount
        stat.count += 1
      } else {
        statsMap.set(dateKey, {
          period: dateKey,
          totalAmount: amount,
          count: 1,
          date: date,
          dayOfWeek: date.toLocaleDateString('zh-CN', { weekday: 'long' })
        })
      }
    })
    
    return Array.from(statsMap.values())
      .sort((a, b) => a.date.getTime() - b.date.getTime())
  }
  
  /**
   * 计算周统计
   */
  static calculateWeeklyStats(expenses: Expense[]): WeeklyStat[] {
    const statsMap = new Map<string, WeeklyStat>()
    
    expenses.forEach(expense => {
      const date = new Date(expense.date)
      const year = date.getFullYear()
      const weekNumber = this.getWeekNumber(date)
      const weekKey = `${year}-W${weekNumber}`
      const amount = Number(expense.amount)
      
      if (statsMap.has(weekKey)) {
        const stat = statsMap.get(weekKey)!
        stat.totalAmount += amount
        stat.count += 1
      } else {
        // 获取该周的第一天作为代表日期
        const weekStartDate = this.getWeekStartDate(date)
        statsMap.set(weekKey, {
          period: weekKey,
          totalAmount: amount,
          count: 1,
          date: weekStartDate,
          weekNumber,
          year
        })
      }
    })
    
    return Array.from(statsMap.values())
      .sort((a, b) => a.date.getTime() - b.date.getTime())
  }
  
  /**
   * 计算月统计
   */
  static calculateMonthlyStats(expenses: Expense[]): MonthlyStat[] {
    const statsMap = new Map<string, MonthlyStat>()
    
    expenses.forEach(expense => {
      const date = new Date(expense.date)
      const year = date.getFullYear()
      const month = date.getMonth() + 1
      const monthKey = `${year}-${String(month).padStart(2, '0')}`
      const amount = Number(expense.amount)
      
      if (statsMap.has(monthKey)) {
        const stat = statsMap.get(monthKey)!
        stat.totalAmount += amount
        stat.count += 1
      } else {
        statsMap.set(monthKey, {
          period: monthKey,
          totalAmount: amount,
          count: 1,
          date: new Date(year, month - 1, 1),
          month,
          year
        })
      }
    })
    
    return Array.from(statsMap.values())
      .sort((a, b) => a.date.getTime() - b.date.getTime())
  }
  
  /**
   * 根据时间范围过滤支出数据
   */
  static filterExpensesByTimeRange(
    expenses: Expense[], 
    timeRange: TimeRange, 
    periodsCount: number = 12
  ): Expense[] {
    const now = new Date()
    let startDate: Date
    
    switch (timeRange) {
      case 'day':
        startDate = new Date(now.getTime() - (periodsCount - 1) * 24 * 60 * 60 * 1000)
        break
      case 'week':
        startDate = new Date(now.getTime() - (periodsCount - 1) * 7 * 24 * 60 * 60 * 1000)
        break
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth() - (periodsCount - 1), 1)
        break
      case 'year':
        startDate = new Date(now.getFullYear() - (periodsCount - 1), 0, 1)
        break
      default:
        return expenses
    }
    
    return expenses.filter(expense => {
      const expenseDate = new Date(expense.date)
      return expenseDate >= startDate && expenseDate <= now
    })
  }
  
  /**
   * 获取周数
   */
  private static getWeekNumber(date: Date): number {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1)
    const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7)
  }
  
  /**
   * 获取周的开始日期（周一）
   */
  private static getWeekStartDate(date: Date): Date {
    const day = date.getDay()
    const diff = date.getDate() - day + (day === 0 ? -6 : 1) // 调整为周一开始
    return new Date(date.setDate(diff))
  }
  
  /**
   * 格式化金额
   */
  static formatAmount(amount: number): string {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 2
    }).format(amount)
  }
  
  /**
   * 格式化百分比
   */
  static formatPercentage(percentage: number): string {
    return `${percentage.toFixed(1)}%`
  }
  
  /**
   * 格式化时间周期显示
   */
  static formatPeriod(period: string, timeRange: TimeRange): string {
    switch (timeRange) {
      case 'day':
        return new Date(period).toLocaleDateString('zh-CN', { 
          month: 'short', 
          day: 'numeric',
          weekday: 'short'
        })
      case 'week':
        const [year, week] = period.split('-W')
        return `${year}年第${week}周`
      case 'month':
        const [yearStr, monthStr] = period.split('-')
        return `${yearStr}年${parseInt(monthStr)}月`
      case 'year':
        return `${period}年`
      default:
        return period
    }
  }
}