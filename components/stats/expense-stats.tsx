'use client';

import { useState, useEffect } from 'react';
import { useExpenseStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { formatCurrency, getDateRange } from '@/lib/utils';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { ArrowLeft } from 'lucide-react';
import { useThemeColorStore } from '@/lib/theme-color';
import { useThemeStore } from '@/lib/theme';

export function ExpenseStats() {
  const { getExpenseStats, getMonthlyStats, getDailyStats } = useExpenseStore();
  const { themeColor } = useThemeColorStore();
  const { actualTheme } = useThemeStore();
  const [timePeriod, setTimePeriod] = useState<'week' | 'month' | 'year' | 'all'>('month');
  const [drillDownData, setDrillDownData] = useState<{ year: number; month: number; monthName: string } | null>(null);
  const [chartColors, setChartColors] = useState({ primary: '', secondary: '', grid: '', text: '' });

  // 获取当前主题色
  useEffect(() => {
    const getComputedColor = (cssVar: string) => {
      if (typeof window === 'undefined') return '';
      const root = document.documentElement;
      const hslValue = getComputedStyle(root).getPropertyValue(cssVar).trim();
      return hslValue ? `hsl(${hslValue})` : '';
    };

    setChartColors({
      primary: getComputedColor('--primary'),
      secondary: getComputedColor('--primary-container'),
      grid: actualTheme === 'dark' ? 'hsl(220 14% 30%)' : 'hsl(220 13% 91%)',
      text: actualTheme === 'dark' ? 'hsl(0 0% 90%)' : 'hsl(0 0% 6%)'
    });
  }, [themeColor, actualTheme]);

  const getStatsData = () => {
    if (timePeriod === 'all') {
      return getExpenseStats();
    }
    const { startDate, endDate } = getDateRange(timePeriod);
    return getExpenseStats(startDate, endDate);
  };

  const stats = getStatsData();
  
  // 根据时间范围获取月度统计
  const getMonthlyStatsData = () => {
    if (timePeriod === 'all') {
      return getMonthlyStats(); // 获取当前年份的数据
    }
    const currentYear = new Date().getFullYear();
    return getMonthlyStats(currentYear);
  };
  
  const monthlyStats = getMonthlyStatsData();

  const pieData = stats.categoryStats.map((stat) => ({
    name: stat.categoryName,
    value: stat.totalAmount,
    color: stat.categoryColor,
    percentage: stat.percentage,
  }));

  // 获取柱状图数据（按月或按天）
  const getBarData = () => {
    if (drillDownData) {
      // 下钻模式：显示按天的数据
      const dailyStats = getDailyStats(drillDownData.year, drillDownData.month);
      return dailyStats.map(stat => ({
        label: `${stat.day}日`,
        amount: stat.totalAmount,
        count: stat.count,
        clickData: null, // 按天数据不支持再下钻
      }));
    } else {
      // 正常模式：显示按月的数据
      return monthlyStats.map((stat, index) => ({
        label: stat.month,
        amount: stat.totalAmount,
        count: stat.count,
        clickData: { year: stat.year, month: index, monthName: stat.month }, // 点击数据
      }));
    }
  };
  
  const barData = getBarData();

  const periodLabels = {
    week: '本周',
    month: '本月',
    year: '今年',
    all: '全部'
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* 顶部时间选择器 */}
      <div className="flex items-center justify-between mb-2 sm:mb-0">
        <h2 className="text-xl sm:text-2xl font-bold">支出统计</h2>
        <Select
          value={timePeriod}
          onValueChange={(value) => {
            setTimePeriod(value as any);
            setDrillDownData(null); // 切换时间范围时重置下钻状态
          }}
        >
          <SelectTrigger className="w-28 sm:w-32 h-9 sm:h-10 text-sm sm:text-base">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="week">本周</SelectItem>
            <SelectItem value="month">本月</SelectItem>
            <SelectItem value="year">今年</SelectItem>
            <SelectItem value="all">全部</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* 统一的统计卡片 */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="text-base sm:text-lg">{periodLabels[timePeriod]}统计</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 sm:space-y-6 pt-0">
          {/* 统计概览 */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="text-center p-2.5 sm:p-3 bg-muted/50 rounded-lg">
              <div className="text-lg sm:text-xl md:text-2xl font-bold text-primary">
                {formatCurrency(stats.totalAmount)}
              </div>
              <div className="text-xs sm:text-sm text-muted-foreground mt-1">
                {periodLabels[timePeriod]}支出
              </div>
            </div>
            <div className="text-center p-2.5 sm:p-3 bg-muted/50 rounded-lg">
              <div className="text-lg sm:text-xl md:text-2xl font-bold text-secondary-foreground">
                {stats.totalCount}
              </div>
              <div className="text-xs sm:text-sm text-muted-foreground mt-1">
                支出笔数
              </div>
            </div>
          </div>

          {stats.categoryStats.length > 0 && (
            <>
              {/* 分类占比图表 */}
              <div>
                <h3 className="text-sm sm:text-base font-semibold mb-2 sm:mb-3">分类占比</h3>
                <div className="h-56 sm:h-64 md:h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percentage }) => 
                          window.innerWidth > 640 ? `${name} ${percentage.toFixed(1)}%` : `${percentage.toFixed(1)}%`
                        }
                        outerRadius={window.innerWidth > 640 ? 80 : 55}
                        fill={chartColors.primary}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(value as number)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* 分类详情 */}
              <div>
                <h3 className="text-sm sm:text-base font-semibold mb-2 sm:mb-3">分类详情</h3>
                <div className="space-y-2 sm:space-y-3">
                  {stats.categoryStats.map((stat) => (
                    <div key={stat.categoryId} className="flex items-center justify-between p-2.5 sm:p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
                        <div
                          className="w-3 h-3 sm:w-4 sm:h-4 rounded-full flex-shrink-0"
                          style={{ backgroundColor: stat.categoryColor }}
                        />
                        <span className="font-medium truncate text-sm sm:text-base">{stat.categoryName}</span>
                      </div>
                      <div className="text-right flex-shrink-0 ml-2">
                        <div className="font-semibold text-sm sm:text-base text-primary">{formatCurrency(stat.totalAmount)}</div>
                        <div className="text-xs text-muted-foreground">
                          {stat.count} 笔 ({stat.percentage.toFixed(1)}%)
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* 月度/日度趋势图表 */}
      {barData.some(data => data.amount > 0) && (
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base sm:text-lg">
                {drillDownData 
                  ? `${drillDownData.year}年${drillDownData.monthName}日度趋势`
                  : (timePeriod === 'all' ? '月度趋势' : `${new Date().getFullYear()}年月度趋势`)
                }
              </CardTitle>
              {drillDownData && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDrillDownData(null)}
                  className="flex items-center space-x-1 text-xs sm:text-sm px-2 sm:px-3 py-1 sm:py-2"
                >
                  <ArrowLeft className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span>返回</span>
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-56 sm:h-64 md:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={barData} 
                  margin={{ top: 15, right: 8, left: 8, bottom: 5 }}
                  onClick={(data) => {
                    if (data && data.activePayload && data.activePayload[0]) {
                      const clickedData = data.activePayload[0].payload;
                      if (clickedData.clickData && !drillDownData) {
                        // 只有在非下钻模式下才能点击下钻
                        setDrillDownData(clickedData.clickData);
                      }
                    }
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                  <XAxis 
                    dataKey="label" 
                    fontSize={10}
                    tick={{ fontSize: window.innerWidth > 640 ? 12 : 10, fill: chartColors.text }}
                    axisLine={{ stroke: chartColors.grid }}
                    tickLine={{ stroke: chartColors.grid }}
                  />
                  <YAxis 
                    tickFormatter={(value) => `¥${value}`}
                    fontSize={10}
                    tick={{ fontSize: window.innerWidth > 640 ? 12 : 10, fill: chartColors.text }}
                    axisLine={{ stroke: chartColors.grid }}
                    tickLine={{ stroke: chartColors.grid }}
                  />
                  <Tooltip 
                    formatter={(value) => [
                      formatCurrency(value as number),
                      '支出金额'
                    ]}
                  />
                  {window.innerWidth > 640 && <Legend />}
                  <Bar 
                    dataKey="amount" 
                    fill={drillDownData ? chartColors.secondary : chartColors.primary} 
                    name="支出金额"
                    style={{ cursor: drillDownData ? 'default' : 'pointer' }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            {!drillDownData && (
              <div className="text-center text-xs sm:text-sm text-muted-foreground mt-2">
                点击柱子查看该月的日度详情
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}