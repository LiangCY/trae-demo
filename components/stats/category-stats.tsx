'use client'

import { useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import { Expense, Category } from '@/types/expense'
import { StatsCalculator, CategoryStat } from '@/lib/stats'

interface CategoryStatsProps {
  expenses: Expense[]
  categories: Category[]
  title?: string
}

export function CategoryStats({ expenses, categories, title = "分类统计" }: CategoryStatsProps) {
  const categoryStats = useMemo(() => {
    return StatsCalculator.calculateCategoryStats(expenses, categories)
  }, [expenses, categories])

  const totalAmount = useMemo(() => {
    return categoryStats.reduce((sum, stat) => sum + stat.totalAmount, 0)
  }, [categoryStats])

  if (categoryStats.length === 0) {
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
        <CardTitle className="flex items-center justify-between">
          <span>{title}</span>
          <span className="text-lg font-bold text-primary">
            {StatsCalculator.formatAmount(totalAmount)}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {categoryStats.map((stat) => (
            <CategoryStatItem key={stat.categoryId} stat={stat} />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

interface CategoryStatItemProps {
  stat: CategoryStat
}

function CategoryStatItem({ stat }: CategoryStatItemProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-4 h-4 rounded-full flex items-center justify-center text-white text-xs font-medium"
            style={{ backgroundColor: stat.categoryColor }}
          >
            {stat.categoryIcon || stat.categoryName.charAt(0)}
          </div>
          <span className="font-medium">{stat.categoryName}</span>
          <span className="text-sm text-muted-foreground">
            ({stat.count}笔)
          </span>
        </div>
        <div className="text-right">
          <div className="font-semibold">
            {StatsCalculator.formatAmount(stat.totalAmount)}
          </div>
          <div className="text-sm text-muted-foreground">
            {StatsCalculator.formatPercentage(stat.percentage)}
          </div>
        </div>
      </div>
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full transition-all duration-300 ease-in-out"
          style={{
            width: `${stat.percentage}%`,
            backgroundColor: stat.categoryColor
          }}
        />
      </div>
    </div>
  )
}