'use client';

import { useState, useMemo } from 'react';
import { useExpenseStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { useConfirmDialog } from '@/components/ui/confirm-dialog';
import { 
  Pencil, 
  Trash2, 
  Loader2, 
  Plus, 
  Calendar,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { toast } from 'sonner';
import { Expense } from '@/types/expense';
import { ExpenseFilters } from '@/lib/expenses';
import { UseExpensesReturn } from '@/hooks/useExpenses';

interface ExpenseListProps {
  onEdit?: (expense: Expense) => void;
  onAddExpense?: () => void;
  expensesHook: UseExpensesReturn;
}

export function ExpenseList({ onEdit, onAddExpense, expensesHook }: ExpenseListProps) {
  const [filters, setFilters] = useState<ExpenseFilters>({});
  
  const { 
    expenses: allExpenses, 
    loading, 
    error, 
    pagination,
    deleteExpense,
    setFilters: updateFilters,
    setPage
  } = expensesHook;
  
  const { categories } = useExpenseStore();
  const { showConfirm, ConfirmDialog } = useConfirmDialog();

  // 根据筛选条件过滤支出数据
  const expenses = useMemo(() => {
    if (!filters.categoryId) {
      return allExpenses;
    }
    return allExpenses.filter(expense => expense.category_id === filters.categoryId);
  }, [allExpenses, filters.categoryId]);

  // 计算当前月份和总计
  const monthlyInfo = useMemo(() => {
    const now = new Date();
    const currentMonth = now.toLocaleDateString('zh-CN', { 
      year: 'numeric', 
      month: 'long' 
    });
    
    // 计算当前月份的支出总计（基于已筛选的数据）
    const currentMonthExpenses = expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate.getFullYear() === now.getFullYear() && 
             expenseDate.getMonth() === now.getMonth();
    });
    
    const totalAmount = currentMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    
    // 获取当前选择的分类信息
    const selectedCategory = filters.categoryId 
      ? categories.find(cat => cat.id === filters.categoryId)
      : null;
    
    return {
      month: currentMonth,
      total: totalAmount,
      count: currentMonthExpenses.length,
      categoryName: selectedCategory?.name
    };
  }, [expenses, filters.categoryId, categories]);

  const handleDelete = (id: string, description: string, amount: number) => {
    showConfirm({
      title: '删除支出记录',
      message: `确定要删除这条支出记录吗？\n金额：¥${amount.toFixed(2)}\n${description ? `备注：${description}` : ''}`,
      variant: 'destructive',
      confirmText: '删除',
      onConfirm: async () => {
        try {
          await deleteExpense(id);
          toast.success('支出记录已删除');
        } catch (error) {
          toast.error(error instanceof Error ? error.message : '删除支出记录失败');
        }
      }
    });
  };

  const handleFilterChange = (newFilters: Partial<ExpenseFilters>) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
  };



  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return '今天';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return '昨天';
    } else {
      return date.toLocaleDateString('zh-CN', {
        month: 'short',
        day: 'numeric',
        weekday: 'short'
      });
    }
  };

  const formatDateKey = (dateString: string) => {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0]; // YYYY-MM-DD format
  };

  const formatDateHeader = (dateKey: string) => {
    const date = new Date(dateKey);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return '今天';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return '昨天';
    } else {
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long'
      });
    }
  };

  // 按日期分组支出记录
  const groupExpensesByDate = (expenses: Expense[]) => {
    const groups: { [key: string]: Expense[] } = {};
    
    expenses.forEach(expense => {
      const dateKey = formatDateKey(expense.date.toString());
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(expense);
    });

    // 按日期排序（最新的在前）
    const sortedKeys = Object.keys(groups).sort((a, b) => b.localeCompare(a));
    
    return sortedKeys.map(dateKey => ({
      date: dateKey,
      expenses: groups[dateKey],
      total: groups[dateKey].reduce((sum, expense) => sum + expense.amount, 0)
    }));
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const getCategoryInfo = useMemo(() => {
    const categoryMap = new Map(categories.map(cat => [cat.id, cat]));
    return (categoryId: string) => categoryMap.get(categoryId);
  }, [categories]);

  if (loading) {
    return (
      <Card className="border-0 shadow-none">
        <CardHeader>
          <CardTitle>
            支出记录
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="ml-2 text-muted-foreground">加载中...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-0 shadow-none">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              支出记录
            </CardTitle>
            {onAddExpense && (
              <Button 
                onClick={onAddExpense} 
                size="sm"
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                记账
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-destructive">
            {error}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-none">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <CardTitle>
              {monthlyInfo.month}
            </CardTitle>
            <div className="text-sm text-muted-foreground mt-1">
              {monthlyInfo.categoryName && (
                <span className="text-primary font-medium">{monthlyInfo.categoryName} · </span>
              )}
              总计 <span className="font-semibold text-primary">{formatAmount(monthlyInfo.total)}</span>
              {monthlyInfo.count > 0 && ` · ${monthlyInfo.count}笔`}
            </div>
          </div>
          {/* 分类筛选 */}
          <div className="w-48">
            <Select
              value={filters.categoryId || 'all'}
              onValueChange={(value) => handleFilterChange({ categoryId: value === 'all' ? undefined : value })}
            >
              <SelectTrigger className="h-8">
                <SelectValue placeholder="所有分类" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">所有分类</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={`${category.id}-${category.updated_at || category.name}`} value={category.id}>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      <span>{category.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {expenses.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              {filters.categoryId 
                ? '没有找到符合条件的支出记录' 
                : '暂无支出记录'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* 按日期分组的支出记录列表 */}
            {groupExpensesByDate(expenses).map((group) => (
              <div key={group.date} className="space-y-2">
                {/* 日期标题和当天总计 */}
                <div className="flex items-center justify-between py-1.5 px-2 bg-muted/30 rounded-lg border">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <h3 className="font-semibold text-base">
                      {formatDateHeader(group.date)}
                    </h3>
                    <span className="text-sm text-muted-foreground">
                      ({group.expenses.length} 笔)
                    </span>
                  </div>
                  <div className="font-bold text-lg text-primary">
                    {formatAmount(group.total)}
                  </div>
                </div>

                {/* 当天的支出记录 */}
                <div className="space-y-2 pl-4">
                  {group.expenses.map((expense) => {
                    const category = getCategoryInfo(expense.category_id);
                    return (
                      <div
                        key={`${expense.id}-${category?.updated_at || category?.name || 'unknown'}`}
                        className="flex items-center justify-between p-2 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center space-x-2 flex-1 min-w-0">
                          {/* 分类图标 */}
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0"
                            style={{ backgroundColor: category?.color || '#6B7280' }}
                          >
                            {category?.icon || category?.name?.charAt(0) || '?'}
                          </div>

                          {/* 支出信息 */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <div className="font-medium text-sm truncate">
                                {category?.name || '未知分类'}
                              </div>
                              <div className="font-semibold text-base text-primary">
                                {formatAmount(expense.amount)}
                              </div>
                            </div>
                            {expense.description && (
                              <div className="text-xs text-muted-foreground truncate mt-1">
                                {expense.description}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* 操作按钮 */}
                        <div className="flex space-x-1 flex-shrink-0 ml-3">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onEdit?.(expense)}
                            className="h-7 w-7"
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(expense.id, expense.description || '', expense.amount)}
                            className="h-7 w-7 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* 分页 */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between pt-4 border-t">
                <div className="text-sm text-muted-foreground">
                  共 {pagination.total} 条记录，第 {pagination.page} / {pagination.totalPages} 页
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(pagination.page - 1)}
                    disabled={pagination.page <= 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    上一页
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(pagination.page + 1)}
                    disabled={pagination.page >= pagination.totalPages}
                  >
                    下一页
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
      {ConfirmDialog}
    </Card>
  );
}