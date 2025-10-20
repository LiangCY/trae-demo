import { getSupabaseClient } from './supabase'
import { Category, CategoryFormData } from '@/types/expense'

export class CategoryService {
  private supabase = getSupabaseClient()

  /**
   * 获取当前用户的所有分类
   */
  async getCategories(): Promise<Category[]> {
    const { data: { user } } = await this.supabase.auth.getUser()
    
    if (!user) {
      throw new Error('用户未登录')
    }

    const { data, error } = await this.supabase
      .from('categories')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true })

    if (error) {
      console.error('获取分类失败:', error)
      throw new Error('获取分类失败')
    }

    return data || []
  }

  /**
   * 根据ID获取单个分类
   */
  async getCategoryById(id: string): Promise<Category | null> {
    const { data: { user } } = await this.supabase.auth.getUser()
    
    if (!user) {
      throw new Error('用户未登录')
    }

    const { data, error } = await this.supabase
      .from('categories')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return null
      }
      console.error('获取分类失败:', error)
      throw new Error('获取分类失败')
    }

    return data
  }

  /**
   * 创建新分类
   */
  async createCategory(categoryData: CategoryFormData): Promise<Category> {
    const { data: { user } } = await this.supabase.auth.getUser()
    
    if (!user) {
      throw new Error('用户未登录')
    }

    // 验证必填字段
    if (!categoryData.name || !categoryData.color) {
      throw new Error('分类名称和颜色为必填项')
    }

    // 检查分类名称是否已存在
    const { data: existingCategory } = await this.supabase
      .from('categories')
      .select('id')
      .eq('user_id', user.id)
      .eq('name', categoryData.name)
      .single()

    if (existingCategory) {
      throw new Error('分类名称已存在')
    }

    const { data, error } = await this.supabase
      .from('categories')
      .insert({
        name: categoryData.name,
        color: categoryData.color,
        icon: categoryData.icon,
        user_id: user.id
      })
      .select()
      .single()

    if (error) {
      console.error('创建分类失败:', error)
      throw new Error('创建分类失败')
    }

    return data
  }

  /**
   * 更新分类
   */
  async updateCategory(id: string, categoryData: CategoryFormData): Promise<Category> {
    const { data: { user } } = await this.supabase.auth.getUser()
    
    if (!user) {
      throw new Error('用户未登录')
    }

    // 验证必填字段
    if (!categoryData.name || !categoryData.color) {
      throw new Error('分类名称和颜色为必填项')
    }

    // 检查分类是否存在且属于当前用户
    const existingCategory = await this.getCategoryById(id)
    if (!existingCategory) {
      throw new Error('分类不存在')
    }

    // 检查新名称是否与其他分类冲突
    const { data: nameConflict } = await this.supabase
      .from('categories')
      .select('id')
      .eq('user_id', user.id)
      .eq('name', categoryData.name)
      .neq('id', id)
      .single()

    if (nameConflict) {
      throw new Error('分类名称已存在')
    }

    const { data, error } = await this.supabase
      .from('categories')
      .update({
        name: categoryData.name,
        color: categoryData.color,
        icon: categoryData.icon,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      console.error('更新分类失败:', error)
      throw new Error('更新分类失败')
    }

    return data
  }

  /**
   * 删除分类
   */
  async deleteCategory(id: string): Promise<void> {
    const { data: { user } } = await this.supabase.auth.getUser()
    
    if (!user) {
      throw new Error('用户未登录')
    }

    // 检查分类是否存在且属于当前用户
    const existingCategory = await this.getCategoryById(id)
    if (!existingCategory) {
      throw new Error('分类不存在')
    }

    // 检查是否有关联的支出记录
    const { data: expenses, error: expenseError } = await this.supabase
      .from('expenses')
      .select('id')
      .eq('category_id', id)
      .limit(1)

    if (expenseError) {
      console.error('检查关联支出失败:', expenseError)
      throw new Error('检查关联支出失败')
    }

    if (expenses && expenses.length > 0) {
      throw new Error('无法删除有关联支出记录的分类')
    }

    const { error } = await this.supabase
      .from('categories')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      console.error('删除分类失败:', error)
      throw new Error('删除分类失败')
    }
  }

  /**
   * 获取分类统计信息
   */
  async getCategoryStats(categoryId?: string): Promise<{
    totalExpenses: number;
    totalAmount: number;
    lastUsed?: Date;
  }> {
    const { data: { user } } = await this.supabase.auth.getUser()
    
    if (!user) {
      throw new Error('用户未登录')
    }

    let query = this.supabase
      .from('expenses')
      .select('amount, created_at')
      .eq('user_id', user.id)

    if (categoryId) {
      query = query.eq('category_id', categoryId)
    }

    const { data: expenses, error } = await query

    if (error) {
      console.error('获取分类统计失败:', error)
      throw new Error('获取分类统计失败')
    }

    const totalExpenses = expenses?.length || 0
    const totalAmount = expenses?.reduce((sum, expense) => sum + expense.amount, 0) || 0
    const lastUsed = expenses?.length > 0 
      ? new Date(Math.max(...expenses.map(e => new Date(e.created_at).getTime())))
      : undefined

    return {
      totalExpenses,
      totalAmount,
      lastUsed
    }
  }

  /**
   * 检查分类名称是否可用
   */
  async isCategoryNameAvailable(name: string, excludeId?: string): Promise<boolean> {
    const { data: { user } } = await this.supabase.auth.getUser()
    
    if (!user) {
      throw new Error('用户未登录')
    }

    let query = this.supabase
      .from('categories')
      .select('id')
      .eq('user_id', user.id)
      .eq('name', name)

    if (excludeId) {
      query = query.neq('id', excludeId)
    }

    const { data } = await query.single()
    
    return !data
  }
}

// 导出单例实例
export const categoryService = new CategoryService()