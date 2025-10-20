'use client';

import { useState, useEffect } from 'react';
import { useExpenseStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Expense } from '@/types/expense';
import { UseExpensesReturn } from '@/hooks/useExpenses';
import { CalendarIcon, DollarSign } from 'lucide-react';

interface ExpenseFormProps {
  onSuccess?: () => void;
  initialData?: Expense;
  expensesHook: UseExpensesReturn;
}

export function ExpenseForm({ onSuccess, initialData, expensesHook }: ExpenseFormProps) {
  const { createExpense, updateExpense } = expensesHook;
  const { categories, isLoading: categoriesLoading } = useExpenseStore();
  
  const [formData, setFormData] = useState({
    amount: initialData?.amount?.toString() || '',
    description: initialData?.description || '',
    category_id: initialData?.category_id || '',
    date: initialData?.date ? new Date(initialData.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      toast.error('请输入有效的支出金额');
      return;
    }

    if (!formData.category_id) {
      toast.error('请选择支出分类');
      return;
    }

    if (!formData.date) {
      toast.error('请选择支出日期');
      return;
    }

    const expenseData = {
      amount: parseFloat(formData.amount),
      description: formData.description.trim() || undefined,
      category_id: formData.category_id,
      date: new Date(formData.date),
    };

    setIsSubmitting(true);
    try {
      if (initialData) {
        await updateExpense(initialData.id, expenseData);
        toast.success('支出记录已更新');
      } else {
        await createExpense(expenseData);
        toast.success('支出记录已添加');
      }

      if (!initialData) {
        setFormData({
          amount: '',
          description: '',
          category_id: '',
          date: new Date().toISOString().split('T')[0],
        });
      }

      onSuccess?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '操作失败');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatAmount = (value: string) => {
    // 只允许数字和小数点
    const cleaned = value.replace(/[^\d.]/g, '');
    // 确保只有一个小数点
    const parts = cleaned.split('.');
    if (parts.length > 2) {
      return parts[0] + '.' + parts.slice(1).join('');
    }
    // 限制小数点后两位
    if (parts[1] && parts[1].length > 2) {
      return parts[0] + '.' + parts[1].slice(0, 2);
    }
    return cleaned;
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatAmount(e.target.value);
    setFormData({ ...formData, amount: formatted });
  };

  return (
    <Card className="border-0 shadow-none">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          {initialData ? '编辑支出' : '添加支出'}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 金额输入 */}
          <div>
            <label htmlFor="amount" className="block text-sm font-medium mb-2">
              支出金额 *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-muted-foreground">¥</span>
              </div>
              <Input
                id="amount"
                type="text"
                placeholder="0.00"
                value={formData.amount}
                onChange={handleAmountChange}
                required
                className="h-12 pl-8 text-lg"
                inputMode="decimal"
              />
            </div>
          </div>

          {/* 分类选择 */}
          <div>
            <label htmlFor="category" className="block text-sm font-medium mb-2">
              支出分类 *
            </label>
            <Select
              value={formData.category_id}
              onValueChange={(value) => setFormData({ ...formData, category_id: value })}
              disabled={categoriesLoading}
            >
              <SelectTrigger className="h-12">
                <SelectValue placeholder="选择分类" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={`${category.id}-${category.updated_at || category.name}`} value={category.id}>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-full flex items-center justify-center text-white text-xs"
                        style={{ backgroundColor: category.color }}
                      >
                        {category.icon || category.name.charAt(0)}
                      </div>
                      <span>{category.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 日期选择 */}
          <div>
            <label htmlFor="date" className="block text-sm font-medium mb-2">
              支出日期 *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <CalendarIcon className="h-4 w-4 text-muted-foreground" />
              </div>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
                className="h-12 pl-10"
                max={new Date().toISOString().split('T')[0]} // 不能选择未来日期
              />
            </div>
          </div>

          {/* 描述输入 */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium mb-2">
              备注说明
            </label>
            <Textarea
              id="description"
              placeholder="添加备注说明（可选）"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="min-h-[80px] resize-none"
              maxLength={200}
            />
            <div className="text-xs text-muted-foreground mt-1">
              {formData.description.length}/200
            </div>
          </div>

          {/* 提交按钮 */}
          <Button 
            type="submit" 
            className="w-full h-12 text-base" 
            disabled={isSubmitting || categoriesLoading}
          >
            {isSubmitting ? '处理中...' : (initialData ? '更新支出' : '添加支出')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}