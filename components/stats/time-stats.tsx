'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Expense } from '@/types/expense'
import { StatsCalculator, TimeRange, TimePeriodStat } from '@/lib/stats'

interface TimeStatsProps {
  expenses: Expense[]
  title?: string
}

export function TimeStats({ expenses, title = "时间趋势" }: TimeStatsProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>('month')
  const [periodsCount, setPeriodsCount] = useState(12)

  const timeStats = useMemo(() => {
    const filteredExpenses = StatsCalculator.filterExpensesByTimeRange(
      expenses, 
      timeRange, 
      periodsCount
    )

    switch (timeRange) {
      case 'day':
        return StatsCalculator.calculateDailyStats(filteredExpenses)
      case 'week':
        return StatsCalculator.calculateWeeklyStats(filteredExpenses)
      case 'month':
        return StatsCalculator.calculateMonthlyStats(filteredExpenses)
      default:
        return StatsCalculator.calculateMonthlyStats(filteredExpenses)
    }
  }, [expenses, timeRange, periodsCount])

  const totalAmount = useMemo(() => {
    return timeStats.reduce((sum, stat) => sum + stat.totalAmount, 0)
  }, [timeStats])

  const averageAmount = useMemo(() => {
    return timeStats.length > 0 ? totalAmount / timeStats.length : 0
  }, [totalAmount, timeStats.length])

  if (timeStats.length === 0) {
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
          {timeStats.length > 0 && (
            <>
              {' · '}平均 <span className="font-semibold">{StatsCalculator.formatAmount(averageAmount)}</span>
            </>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {timeStats.map((stat, index) => (
            <TimeStatItem 
              key={stat.period} 
              stat={stat} 
              timeRange={timeRange}
              maxAmount={Math.max(...timeStats.map(s => s.totalAmount))}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

interface TimeStatItemProps {
  stat: TimePeriodStat
  timeRange: TimeRange
  maxAmount: number
}

function TimeStatItem({ stat, timeRange, maxAmount }: TimeStatItemProps) {
  const percentage = maxAmount > 0 ? (stat.totalAmount / maxAmount) * 100 : 0

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm">
            {StatsCalculator.formatPeriod(stat.period, timeRange)}
          </span>
          <span className="text-xs text-muted-foreground">
            ({stat.count}笔)
          </span>
        </div>
        <div className="text-right">
          <div className="font-semibold text-sm">
            {StatsCalculator.formatAmount(stat.totalAmount)}
          </div>
        </div>
      </div>
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full transition-all duration-300 ease-in-out bg-primary"
          style={{
            width: `${percentage}%`
          }}
        />
      </div>
    </div>
  )
}