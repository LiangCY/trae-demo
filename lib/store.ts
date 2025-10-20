import { create } from 'zustand';
import { Category, Expense, ExpenseWithCategory, ExpenseStats, CategoryStats, MonthlyStats, DailyStats } from '@/types/expense';
import { categoryService } from './categories';
import { expenseService } from './expenses';
import { supabaseAuthService } from './supabase-auth';
import { User, AuthState } from './supabase';

interface ExpenseStore extends AuthState {
  expenses: Expense[];
  categories: Category[];
  isLoading: boolean;
  
  // Expense actions
  addExpense: (expense: Omit<Expense, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => Promise<Expense>;
  updateExpense: (id: string, expense: Omit<Expense, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => Promise<Expense>;
  deleteExpense: (id: string) => Promise<void>;
  getExpenseById: (id: string) => Expense | undefined;
  getExpensesWithCategory: () => ExpenseWithCategory[];
  
  // Category actions
  addCategory: (category: Omit<Category, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateCategory: (id: string, category: Omit<Category, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  getCategoryById: (id: string) => Category | undefined;
  
  // Statistics
  getExpenseStats: (startDate?: Date, endDate?: Date) => ExpenseStats;
  getCategoryStats: (startDate?: Date, endDate?: Date) => CategoryStats[];
  getMonthlyStats: (year?: number) => MonthlyStats[];
  getDailyStats: (year: number, month: number) => DailyStats[];
  
  // Utility
  loadData: () => Promise<void>;
  
  // Auth actions
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, username?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}



export const useExpenseStore = create<ExpenseStore>()((set, get) => ({
  expenses: [],
  categories: [],
  isLoading: false,
  user: null,
  isAuthenticated: false,

  // 加载数据
  loadData: async () => {
    set({ isLoading: true });
    try {
      // 使用 Supabase 服务加载数据
      const [expensesResponse, categories] = await Promise.all([
        expenseService.getExpenses({}, 1, 1000), // 获取大量数据，实际应用中可能需要分页
        categoryService.getCategories()
      ]);
      set({ 
        expenses: expensesResponse.expenses, 
        categories, 
        isLoading: false 
      });
    } catch (error) {
      console.error('Error loading data:', error);
      set({ isLoading: false });
    }
  },

  addExpense: async (expenseData) => {
    try {
      const newExpense = await expenseService.createExpense(expenseData);
      set((state) => ({
        expenses: [...state.expenses, newExpense],
      }));
      return newExpense;
    } catch (error) {
      console.error('Error adding expense:', error);
      throw error;
    }
  },

  updateExpense: async (id, updates) => {
    try {
      const updatedExpense = await expenseService.updateExpense(id, updates);
      set((state) => ({
        expenses: state.expenses.map((expense) =>
          expense.id === id ? updatedExpense : expense
        ),
      }));
      return updatedExpense;
    } catch (error) {
      console.error('Error updating expense:', error);
      throw error;
    }
  },

  deleteExpense: async (id) => {
    try {
      await expenseService.deleteExpense(id);
      set((state) => ({
        expenses: state.expenses.filter((expense) => expense.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting expense:', error);
      throw error;
    }
  },

      getExpenseById: (id) => {
        return get().expenses.find((expense) => expense.id === id);
      },

      getExpensesWithCategory: () => {
        const { expenses, categories } = get();
        return expenses.map((expense) => ({
          ...expense,
          category: categories.find((cat) => cat.id === expense.category_id) || {
            id: 'unknown',
            name: '未知分类',
            color: '#6b7280',
            icon: '',
            user_id: '',
            created_at: new Date(),
            updated_at: new Date(),
          },
        }));
      },

  addCategory: async (categoryData) => {
    try {
      const newCategory = await categoryService.createCategory(categoryData);
      set((state) => ({
        categories: [...state.categories, newCategory],
      }));
    } catch (error) {
      console.error('Error adding category:', error);
      throw error;
    }
  },

  updateCategory: async (id, updates) => {
    try {
      const updatedCategory = await categoryService.updateCategory(id, updates);
      set((state) => ({
        categories: state.categories.map((category) =>
          category.id === id ? updatedCategory : category
        ),
      }));
    } catch (error) {
      console.error('Error updating category:', error);
      throw error;
    }
  },

  deleteCategory: async (id) => {
    try {
      await categoryService.deleteCategory(id);
      set((state) => ({
        categories: state.categories.filter((category) => category.id !== id),
        expenses: state.expenses.filter((expense) => expense.category_id !== id),
      }));
    } catch (error) {
      console.error('Error deleting category:', error);
      throw error;
    }
  },

      getCategoryById: (id) => {
        return get().categories.find((category) => category.id === id);
      },

      getExpenseStats: (startDate, endDate) => {
        const { expenses, categories } = get();
        
        let filteredExpenses = expenses;
        if (startDate && endDate) {
          filteredExpenses = expenses.filter((expense) => {
            const expenseDate = new Date(expense.date);
            return expenseDate >= startDate && expenseDate <= endDate;
          });
        }

        const totalAmount = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
        const totalCount = filteredExpenses.length;

        const categoryStatsMap = new Map<string, CategoryStats>();
        
        filteredExpenses.forEach((expense) => {
          const category = categories.find((cat) => cat.id === expense.category_id);
          if (!category) return;

          const existing = categoryStatsMap.get(expense.category_id);
          if (existing) {
            existing.totalAmount += expense.amount;
            existing.count += 1;
          } else {
            categoryStatsMap.set(expense.category_id, {
              categoryId: expense.category_id,
              categoryName: category.name,
              categoryColor: category.color,
              totalAmount: expense.amount,
              count: 1,
              percentage: 0,
            });
          }
        });

        const categoryStats = Array.from(categoryStatsMap.values()).map((stat) => ({
          ...stat,
          percentage: totalAmount > 0 ? (stat.totalAmount / totalAmount) * 100 : 0,
        }));

        const monthlyStatsMap = new Map<string, MonthlyStats>();
        filteredExpenses.forEach((expense) => {
          const date = new Date(expense.date);
          const key = `${date.getFullYear()}-${date.getMonth()}`;
          const existing = monthlyStatsMap.get(key);
          
          if (existing) {
            existing.totalAmount += expense.amount;
            existing.count += 1;
          } else {
            monthlyStatsMap.set(key, {
              month: date.toLocaleString('zh-CN', { month: 'long' }),
              year: date.getFullYear(),
              totalAmount: expense.amount,
              count: 1,
            });
          }
        });

        const monthlyStats = Array.from(monthlyStatsMap.values());

        return {
          totalAmount,
          totalCount,
          categoryStats,
          monthlyStats,
        };
      },

      getCategoryStats: (startDate, endDate) => {
        return get().getExpenseStats(startDate, endDate).categoryStats;
      },

      getMonthlyStats: (year) => {
        const { expenses } = get();
        const currentYear = year || new Date().getFullYear();
        
        const yearExpenses = expenses.filter((expense) => {
          const expenseDate = new Date(expense.date);
          return expenseDate.getFullYear() === currentYear;
        });

        const monthlyStatsMap = new Map<number, MonthlyStats>();
        
        // Initialize all months
        for (let month = 0; month < 12; month++) {
          monthlyStatsMap.set(month, {
            month: new Date(currentYear, month).toLocaleString('zh-CN', { month: 'long' }),
            year: currentYear,
            totalAmount: 0,
            count: 0,
          });
        }

        yearExpenses.forEach((expense) => {
          const date = new Date(expense.date);
          const month = date.getMonth();
          const existing = monthlyStatsMap.get(month)!;
          existing.totalAmount += expense.amount;
          existing.count += 1;
        });

        return Array.from(monthlyStatsMap.values());
      },

      getDailyStats: (year, month) => {
        const { expenses } = get();
        
        // 过滤指定年月的支出
        const monthExpenses = expenses.filter((expense) => {
          const expenseDate = new Date(expense.date);
          return expenseDate.getFullYear() === year && expenseDate.getMonth() === month;
        });

        const dailyStatsMap = new Map<number, DailyStats>();
        
        // 获取该月的天数
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        // 初始化所有天数
        for (let day = 1; day <= daysInMonth; day++) {
          const date = new Date(year, month, day);
          dailyStatsMap.set(day, {
            day,
            date: date.toISOString().split('T')[0],
            totalAmount: 0,
            count: 0,
          });
        }

        // 统计每天的支出
        monthExpenses.forEach((expense) => {
          const expenseDate = new Date(expense.date);
          const day = expenseDate.getDate();
          const existing = dailyStatsMap.get(day)!;
          existing.totalAmount += expense.amount;
          existing.count += 1;
        });

        return Array.from(dailyStatsMap.values());
      },



  // Auth actions
  login: async (email: string, password: string) => {
    set({ isLoading: true });
    try {
      const result = await supabaseAuthService.login(email, password);
      if (result.success && result.user) {
        set({ 
          user: result.user, 
          isAuthenticated: true, 
          isLoading: false 
        });
        // 登录成功后加载用户数据
        await get().loadData();
        return { success: true };
      } else {
        set({ isLoading: false });
        return { success: false, error: result.error || '登录失败' };
      }
    } catch (error) {
      console.error('Login error:', error);
      set({ isLoading: false });
      return { success: false, error: '登录失败，请重试' };
    }
  },

  register: async (email: string, password: string, username?: string) => {
    set({ isLoading: true });
    try {
      const result = await supabaseAuthService.register(email, password, username);
      if (result.success && result.user) {
        set({ 
          user: result.user, 
          isAuthenticated: true, 
          isLoading: false 
        });
        return { success: true };
      } else {
        set({ isLoading: false });
        return { success: false, error: result.error || '注册失败' };
      }
    } catch (error) {
      console.error('Register error:', error);
      set({ isLoading: false });
      return { success: false, error: '注册失败，请重试' };
    }
  },

  logout: async () => {
    try {
      await supabaseAuthService.logout();
      set({ 
        user: null, 
        isAuthenticated: false,
        expenses: [],
        categories: []
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
  },

  checkAuth: async () => {
    try {
      const user = await supabaseAuthService.getCurrentUser();
      const isAuthenticated = await supabaseAuthService.isAuthenticated();
      set({ user, isAuthenticated });
      
      if (isAuthenticated && user) {
        // 如果已认证，加载用户数据
        await get().loadData();
      }
    } catch (error) {
      console.error('Check auth error:', error);
      set({ user: null, isAuthenticated: false });
    }
  },
}));