'use client'

import { useState, useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Expense } from '@/types/expense'
import { StatsCalculator, TimeRange } from '@/lib/stats'

interface TimeBarChartProps {
  expenses: Expense[]
  title?: string
  height?: number
}

export function TimeBarChart({ 
  expenses, 
  title = "支出趋势", 
  height = 300 
}: TimeBarChartProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>('month')
  const [periodsCount, setPeriodsCount] = useState(12)

  const chartData = useMemo(() => {
    const filteredExpenses = StatsCalculator.filterExpensesByTimeRange(
      expenses, 
      timeRange, 
      periodsCount
    )

    let timeStats
    switch (timeRange) {
      case 'day':
        timeStats = StatsCalculator.calculateDailyStats(filteredExpenses)
        break
      case 'week':
        timeStats = StatsCalculator.calculateWeeklyStats(filteredExpenses)
        break
      case 'month':
        timeStats = StatsCalculator.calculateMonthlyStats(filteredExpenses)
        break
      default:
        timeStats = StatsCalculator.calculateMonthlyStats(filteredExpenses)
    }

    return timeStats.map(stat => ({
      period: StatsCalculator.formatPeriod(stat.period, timeRange),
      amount: stat.totalAmount,
      count: stat.count,
      date: stat.date
    }))
  }, [expenses, timeRange, periodsCount])

  const totalAmount = useMemo(() => {
    return chartData.reduce((sum, item) => sum + item.amount, 0)
  }, [chartData])

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            暂无数据
          </div>
        </CardContent>
      </Card>
    )
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-background border border-border rounded-lg p-3 shadow-lg">
          <div className="font-medium mb-2">{label}</div>
          <div className="text-sm space-y-1">
            <div>金额: {StatsCalculator.formatAmount(data.amount)}</div>
            <div>笔数: {data.count}笔</div>
          </div>
        </div>
      )
    }
    return null
  }

  const formatYAxisTick = (value: number) => {
    if (value >= 10000) {
      return `${(value / 10000).toFixed(1)}万`
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}k`
    }
    return value.toString()
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{title}</CardTitle>
          <div className="flex items-center gap-2">
            <Select
              value={timeRange}
              onValueChange={(value: TimeRange) => setTimeRange(value)}
            >
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">按日</SelectItem>
                <SelectItem value="week">按周</SelectItem>
                <SelectItem value="month">按月</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={periodsCount.toString()}
              onValueChange={(value) => setPeriodsCount(parseInt(value))}
            >
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7</SelectItem>
                <SelectItem value="12">12</SelectItem>
                <SelectItem value="24">24</SelectItem>
                <SelectItem value="30">30</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="text-sm text-muted-foreground mt-2">
          总计 <span className="font-semibold text-primary">{StatsCalculator.formatAmount(totalAmount)}</span>
        </div>
      </CardHeader>
      <CardContent>
        <div style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="period" 
                tick={{ fontSize: 12 }}
                angle={timeRange === 'day' ? -45 : 0}
                textAnchor={timeRange === 'day' ? 'end' : 'middle'}
                height={timeRange === 'day' ? 60 : 30}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                tickFormatter={formatYAxisTick}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="amount" 
                fill="hsl(var(--primary))"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}