export interface Category {
  id: string;
  name: string;
  color: string;
  icon?: string;
  user_id: string;
  created_at: Date;
  updated_at: Date;
}

export interface CategoryOption {
  id: string;
  name: string;
  color: string;
  icon?: string;
  isPreset?: boolean;
}

export interface Expense {
  id: string;
  amount: number;
  description?: string;
  category_id: string;
  date: Date;
  user_id: string;
  created_at: Date;
  updated_at: Date;
}

export interface ExpenseWithCategory extends Expense {
  category: Category;
}

export interface ExpenseStats {
  totalAmount: number;
  totalCount: number;
  categoryStats: CategoryStats[];
  monthlyStats: MonthlyStats[];
}

export interface CategoryStats {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  totalAmount: number;
  count: number;
  percentage: number;
}

export interface MonthlyStats {
  month: string;
  year: number;
  totalAmount: number;
  count: number;
}

export interface DailyStats {
  day: number;
  date: string;
  totalAmount: number;
  count: number;
}

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

export type ExpenseFormData = Omit<Expense, 'id' | 'user_id' | 'created_at' | 'updated_at'>;
export type CategoryFormData = Omit<Category, 'id' | 'user_id' | 'created_at' | 'updated_at'>;