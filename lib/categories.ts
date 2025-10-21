import { apiClient } from './api-client'
import { Category, CategoryFormData } from '@/types/expense'

export class CategoryService {
  /**
   * 获取当前用户的所有分类
   */
  async getCategories(): Promise<Category[]> {
    return apiClient.get<Category[]>('/categories')
  }

  /**
   * 根据ID获取单个分类
   */
  async getCategoryById(id: string): Promise<Category | null> {
    try {
      return await apiClient.get<Category>(`/categories/${id}`)
    } catch (error) {
      if (error instanceof Error && error.message.includes('404')) {
        return null
      }
      throw error
    }
  }

  /**
   * 创建新分类
   */
  async createCategory(categoryData: CategoryFormData): Promise<Category> {
    return apiClient.post<Category>('/categories', categoryData)
  }

  /**
   * 更新分类
   */
  async updateCategory(id: string, categoryData: CategoryFormData): Promise<Category> {
    return apiClient.put<Category>(`/categories/${id}`, categoryData)
  }

  /**
   * 删除分类
   */
  async deleteCategory(id: string): Promise<void> {
    await apiClient.delete(`/categories/${id}`)
  }

  /**
   * 获取分类统计信息
   */
  async getCategoryStats(categoryId: string): Promise<{
    totalExpenses: number;
    totalAmount: number;
    lastUsed?: Date;
  }> {
    return apiClient.get<{
      totalExpenses: number;
      totalAmount: number;
      lastUsed?: Date;
    }>(`/categories/${categoryId}/stats`)
  }

  /**
   * 检查分类名称是否可用
   */
  async isCategoryNameAvailable(name: string, excludeId?: string): Promise<boolean> {
    const params: Record<string, string> = { name }
    if (excludeId) {
      params.excludeId = excludeId
    }
    
    const result = await apiClient.get<{ available: boolean }>('/categories/check-name', params)
    return result.available
  }
}

// 导出单例实例
export const categoryService = new CategoryService()