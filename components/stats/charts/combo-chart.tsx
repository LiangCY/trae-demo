'use client'

import { useMemo } from 'react'
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Expense } from '@/types/expense'
import { StatsCalculator } from '@/lib/stats'

interface ComboChartProps {
  expenses: Expense[]
  allExpenses?: Expense[] // 新增：用于月度趋势的完整数据
  title?: string
  height?: number
}

export function ComboChart({ 
  expenses, 
  allExpenses,
  title = "月度趋势", 
  height = 300 
}: ComboChartProps) {
  const chartData = useMemo(() => {
    // 如果提供了 allExpenses，使用它来计算月度趋势；否则使用 expenses
    const dataSource = allExpenses || expenses
    
    // 固定按月统计，显示最近12个月
    const filteredExpenses = StatsCalculator.filterExpensesByTimeRange(
      dataSource, 
      'month', 
      12
    )

    // 固定使用月统计
    const timeStats = StatsCalculator.calculateMonthlyStats(filteredExpenses)

    return timeStats.map(stat => ({
      period: StatsCalculator.formatPeriod(stat.period, 'month'),
      amount: stat.totalAmount,
      count: stat.count,
      avgAmount: stat.count > 0 ? stat.totalAmount / stat.count : 0,
      date: stat.date
    }))
  }, [expenses, allExpenses])

  const totalAmount = useMemo(() => {
    return chartData.reduce((sum, item) => sum + item.amount, 0)
  }, [chartData])

  const totalCount = useMemo(() => {
    return chartData.reduce((sum, item) => sum + item.count, 0)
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
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-primary rounded"></div>
              <span>金额: {StatsCalculator.formatAmount(data.amount)}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-orange-500 rounded"></div>
              <span>笔数: {data.count}笔</span>
            </div>
            <div>平均: {StatsCalculator.formatAmount(data.avgAmount)}</div>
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
        <CardTitle>{title}</CardTitle>
        <div className="text-sm text-muted-foreground mt-2 flex items-center gap-4">
          <span>
            总计 <span className="font-semibold text-primary">{StatsCalculator.formatAmount(totalAmount)}</span>
          </span>
          <span>
            总笔数 <span className="font-semibold">{totalCount}笔</span>
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="period" 
                tick={{ fontSize: 12 }}
                angle={0}
                textAnchor="middle"
                height={30}
              />
              <YAxis 
                yAxisId="amount"
                tick={{ fontSize: 12 }}
                tickFormatter={formatYAxisTick}
              />
              <YAxis 
                yAxisId="count"
                orientation="right"
                tick={{ fontSize: 12 }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                yAxisId="amount"
                dataKey="amount" 
                fill="hsl(var(--primary))"
                radius={[4, 4, 0, 0]}
                opacity={0.8}
              />
              <Line 
                yAxisId="count"
                type="monotone" 
                dataKey="count" 
                stroke="#f97316"
                strokeWidth={2}
                dot={{ fill: '#f97316', strokeWidth: 2, r: 4 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center justify-center gap-6 mt-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-primary rounded"></div>
            <span>支出金额</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-orange-500 rounded"></div>
            <span>支出笔数</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}