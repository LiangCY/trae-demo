'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar, TrendingUp, PieChart, BarChart3, Activity } from 'lucide-react'
import { Expense, Category } from '@/types/expense'
import { StatsCalculator } from '@/lib/stats'
import { CategoryPieChart } from './charts/pie-chart'
import { ComboChart } from './charts/combo-chart'

interface StatsPageProps {
  expenses: Expense[]
  categories: Category[]
}

export function StatsPage({ expenses, categories }: StatsPageProps) {
  const [dateRange, setDateRange] = useState<string>('month')

  // 根据选择的时间范围过滤数据
  const filteredExpenses = useMemo(() => {
    if (dateRange === 'all') return expenses

    const now = new Date()
    let startDate: Date
    let endDate: Date

    if (dateRange === 'month') {
      // 当前月
      startDate = new Date(now.getFullYear(), now.getMonth(), 1)
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)
    } else if (dateRange === 'year') {
      // 当前年
      startDate = new Date(now.getFullYear(), 0, 1)
      endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59)
    } else if (dateRange.includes('-')) {
      // 特定月份格式：YYYY-MM
      const [year, month] = dateRange.split('-').map(Number)
      startDate = new Date(year, month - 1, 1)
      endDate = new Date(year, month, 0, 23, 59, 59)
    } else {
      return expenses
    }

    return expenses.filter(expense => {
      const expenseDate = new Date(expense.date)
      return expenseDate >= startDate && expenseDate <= endDate
    })
  }, [expenses, dateRange])

  // 计算总体统计数据
  const overallStats = useMemo(() => {
    const totalAmount = filteredExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0)
    const totalCount = filteredExpenses.length
    const categoryStats = StatsCalculator.calculateCategoryStats(filteredExpenses, categories)
    const avgAmount = totalCount > 0 ? totalAmount / totalCount : 0

    // 计算最高支出的分类
    const topCategory = categoryStats.length > 0 ? categoryStats[0] : null

    // 计算最近7天的支出
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    const recentExpenses = filteredExpenses.filter(expense => 
      new Date(expense.date) >= sevenDaysAgo
    )
    const recentAmount = recentExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0)

    return {
      totalAmount,
      totalCount,
      avgAmount,
      topCategory,
      recentAmount,
      recentCount: recentExpenses.length
    }
  }, [filteredExpenses, categories])

  // 生成日期范围选项
  const dateRangeOptions = useMemo(() => {
    const options = [
      { value: 'month', label: '本月' },
      { value: 'year', label: '本年' },
      { value: 'all', label: '全部' }
    ]
    
    // 获取所有有消费记录的月份
    const monthsWithExpenses = new Set<string>()
    expenses.forEach(expense => {
      const date = new Date(expense.date)
      const year = date.getFullYear()
      const month = date.getMonth() + 1
      const monthKey = `${year}-${String(month).padStart(2, '0')}`
      monthsWithExpenses.add(monthKey)
    })
    
    // 将有消费记录的月份转换为选项，并按时间倒序排列
    const monthOptions = Array.from(monthsWithExpenses)
      .map(monthKey => {
        const [year, month] = monthKey.split('-').map(Number)
        return {
          value: monthKey,
          label: `${year}年${month}月`,
          date: new Date(year, month - 1, 1)
        }
      })
      .sort((a, b) => b.date.getTime() - a.date.getTime()) // 按时间倒序
    
    // 过滤掉本月（已经有"本月"选项）
    const now = new Date()
    const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    
    monthOptions.forEach(option => {
      if (option.value !== currentMonthKey) {
        options.push({ value: option.value, label: option.label })
      }
    })
    
    return options
  }, [expenses])

  const getDateRangeLabel = () => {
    const now = new Date()
    if (dateRange === 'month') {
      return now.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' })
    } else if (dateRange === 'year') {
      return `${now.getFullYear()}年`
    } else if (dateRange === 'all') {
      return '全部时间'
    } else if (dateRange.includes('-')) {
      const [year, month] = dateRange.split('-').map(Number)
      return `${year}年${month}月`
    } else {
      return ''
    }
  }

  if (filteredExpenses.length === 0) {
    return (
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                支出统计
              </CardTitle>
              <Select value={dateRange} onValueChange={(value: string) => setDateRange(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {dateRangeOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              {dateRange === 'all' ? '暂无支出记录' : `${getDateRangeLabel()}暂无支出记录`}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 页面标题和时间范围选择 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              支出统计
            </CardTitle>
            <Select value={dateRange} onValueChange={(value: string) => setDateRange(value)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {dateRangeOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="text-sm text-muted-foreground">
            {getDateRangeLabel()}
          </div>
        </CardHeader>
      </Card>

      {/* 总体统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <div className="text-sm text-muted-foreground">总支出</div>
            </div>
            <div className="text-2xl font-bold text-primary mt-1">
              {StatsCalculator.formatAmount(overallStats.totalAmount)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-500" />
              <div className="text-sm text-muted-foreground">总笔数</div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {overallStats.totalCount}笔
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-green-500" />
              <div className="text-sm text-muted-foreground">平均支出</div>
            </div>
            <div className="text-2xl font-bold mt-1">
              {StatsCalculator.formatAmount(overallStats.avgAmount)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <PieChart className="h-4 w-4 text-orange-500" />
              <div className="text-sm text-muted-foreground">最高分类</div>
            </div>
            <div className="text-sm font-bold mt-1 truncate">
              {overallStats.topCategory?.categoryName || '无'}
            </div>
            {overallStats.topCategory && (
              <div className="text-xs text-muted-foreground">
                {StatsCalculator.formatAmount(overallStats.topCategory.totalAmount)}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 统计图表和详细数据 */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <CategoryPieChart 
            expenses={filteredExpenses} 
            categories={categories}
            title="分类占比"
            height={300}
          />
          <ComboChart 
            expenses={filteredExpenses}
            allExpenses={expenses}
            title="月度趋势"
            height={300}
          />
        </div>
      </div>
    </div>
  )
}