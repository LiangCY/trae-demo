'use client';

import { useState, useEffect } from 'react';
import { ExpenseForm } from '@/components/expense/expense-form';
import { ExpenseList } from '@/components/expense/expense-list';
import { CategoryForm } from '@/components/category/category-form';
import { CategoryList } from '@/components/category/category-list';
import { Button } from '@/components/ui/button';
import { BottomNav } from '@/components/ui/bottom-nav';
import { Modal } from '@/components/ui/modal';
import { BarChart3, Tags, Receipt, Plus, User } from 'lucide-react';
import { Toaster } from 'sonner';
import { ProfilePage } from '@/components/profile/profile-page';
import { AuthGuard } from '@/components/auth/auth-guard';
import { StatsPage } from '@/components/stats/stats-page';
import { useExpenseStore } from '@/lib/store';
import { Expense } from '@/types/expense';
import { Category } from '@/types/expense';


type TabType = 'expenses' | 'categories' | 'stats' | 'profile';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('expenses');
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // 使用全局 store
  const { 
    expenses,
    categories, 
    addExpense,
    updateExpense,
    deleteExpense,
    addCategory, 
    updateCategory, 
    deleteCategory,
    loadData,
    isLoading 
  } = useExpenseStore();

  // 创建兼容的 expensesHook 对象
  const expensesHook = {
    expenses,
    loading: isLoading,
    error: null,
    pagination: {
      page: 1,
      limit: 20,
      total: expenses.length,
      totalPages: Math.ceil(expenses.length / 20)
    },
    createExpense: addExpense,
    updateExpense,
    deleteExpense,
    getExpenseById: (id: string) => expenses.find(e => e.id === id),
    refreshExpenses: loadData,
    setFilters: () => {}, // 暂时空实现
    setPage: () => {}, // 暂时空实现
    clearError: () => {}
  };

  // 在组件挂载时加载数据
  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setShowExpenseForm(true);
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setShowCategoryForm(true);
  };

  const handleExpenseFormSuccess = () => {
    setShowExpenseForm(false);
    setEditingExpense(null);
  };

  const handleCategoryFormSuccess = () => {
    setShowCategoryForm(false);
    setEditingCategory(null);
    // 分类更新后，重新加载数据以确保分类信息同步
    loadData();
  };

  const bottomNavItems = [
    { 
      id: 'expenses' as TabType, 
      label: '明细', 
      icon: <Receipt className="h-5 w-5" />,
      activeIcon: <Receipt className="h-5 w-5" />
    },
    { 
      id: 'stats' as TabType, 
      label: '统计', 
      icon: <BarChart3 className="h-5 w-5" />,
      activeIcon: <BarChart3 className="h-5 w-5" />
    },
    { 
      id: 'add', 
      label: '记账', 
      icon: <Plus className="h-6 w-6" />,
      activeIcon: <Plus className="h-6 w-6" />
    },
    { 
      id: 'categories' as TabType, 
      label: '分类', 
      icon: <Tags className="h-5 w-5" />,
      activeIcon: <Tags className="h-5 w-5" />
    },
    { 
      id: 'profile' as TabType, 
      label: '我的', 
      icon: <User className="h-5 w-5" />,
      activeIcon: <User className="h-5 w-5" />
    },
  ];

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background text-foreground pb-16">
        <Toaster position="top-center" richColors />
        
        <header className="border-b bg-card sticky top-0 z-40">
          <div className="container mx-auto px-2 py-2">
            <div className="flex items-center justify-between">
              <h1 className="text-xl sm:text-2xl font-bold text-primary">💰 记账本</h1>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-2 py-2">
          {/* Mobile-first layout */}
          {activeTab === 'expenses' && (
            <div className="space-y-4">
              <ExpenseList 
                onEdit={handleEditExpense}
                expensesHook={expensesHook}
              />
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="space-y-4">
              <CategoryList 
                onEdit={handleEditCategory}
                onAddCategory={() => setShowCategoryForm(true)}
              />
            </div>
          )}

          {activeTab === 'profile' && (
            <ProfilePage />
          )}

          {activeTab === 'stats' && (
            <StatsPage expenses={expenses} categories={categories} />
          )}


        </main>



        {/* Modals */}
        <Modal
          isOpen={showExpenseForm}
          onClose={handleExpenseFormSuccess}
          title={editingExpense ? '编辑支出' : '添加支出'}
          size="md"
        >
          <ExpenseForm
            onSuccess={handleExpenseFormSuccess}
            initialData={editingExpense || undefined}
            expensesHook={expensesHook}
          />
        </Modal>

        <Modal
          isOpen={showCategoryForm}
          onClose={handleCategoryFormSuccess}
          title={editingCategory ? '编辑分类' : '添加分类'}
          size="md"
        >
          <CategoryForm
            onSuccess={handleCategoryFormSuccess}
            initialData={editingCategory || undefined}
          />
        </Modal>



        {/* Bottom Navigation */}
        <BottomNav
          items={bottomNavItems}
          activeItem={activeTab}
          onItemChange={(itemId) => {
            if (itemId === 'add') {
              // 底部添加按钮专门用于记账（添加支出）
              setShowExpenseForm(true);
              // 如果当前不在支出页面，切换到支出页面
              if (activeTab !== 'expenses') {
                setActiveTab('expenses');
              }
            } else {
              // For regular navigation items, always update the active tab
              setActiveTab(itemId as TabType);
              // Close any open forms when switching tabs
              setShowExpenseForm(false);
              setShowCategoryForm(false);
              setEditingExpense(null);
              setEditingCategory(null);
            }
          }}
        />
      </div>
    </AuthGuard>
  );
}