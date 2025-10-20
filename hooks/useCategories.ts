import { useState, useEffect, useCallback } from 'react'
import { Category, CategoryFormData } from '@/types/expense'
import { categoryService } from '@/lib/categories'

interface UseCategoriesReturn {
  categories: Category[]
  loading: boolean
  error: string | null
  createCategory: (data: CategoryFormData) => Promise<Category>
  updateCategory: (id: string, data: CategoryFormData) => Promise<Category>
  deleteCategory: (id: string) => Promise<void>
  getCategoryById: (id: string) => Category | undefined
  refreshCategories: () => Promise<void>
  clearError: () => void
}

export function useCategories(): UseCategoriesReturn {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const refreshCategories = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await categoryService.getCategories()
      setCategories(data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取分类失败'
      setError(errorMessage)
      console.error('获取分类失败:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const createCategory = useCallback(async (data: CategoryFormData): Promise<Category> => {
    try {
      setError(null)
      const newCategory = await categoryService.createCategory(data)
      setCategories(prev => [...prev, newCategory])
      return newCategory
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '创建分类失败'
      setError(errorMessage)
      throw err
    }
  }, [])

  const updateCategory = useCallback(async (id: string, data: CategoryFormData): Promise<Category> => {
    try {
      setError(null)
      const updatedCategory = await categoryService.updateCategory(id, data)
      setCategories(prev => 
        prev.map(category => 
          category.id === id ? updatedCategory : category
        )
      )
      return updatedCategory
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '更新分类失败'
      setError(errorMessage)
      throw err
    }
  }, [])

  const deleteCategory = useCallback(async (id: string): Promise<void> => {
    try {
      setError(null)
      await categoryService.deleteCategory(id)
      setCategories(prev => prev.filter(category => category.id !== id))
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '删除分类失败'
      setError(errorMessage)
      throw err
    }
  }, [])

  const getCategoryById = useCallback((id: string): Category | undefined => {
    return categories.find(category => category.id === id)
  }, [categories])

  useEffect(() => {
    refreshCategories()
  }, [refreshCategories])

  return {
    categories,
    loading,
    error,
    createCategory,
    updateCategory,
    deleteCategory,
    getCategoryById,
    refreshCategories,
    clearError
  }
}

// 单个分类的Hook
export function useCategory(id: string) {
  const [category, setCategory] = useState<Category | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refreshCategory = useCallback(async () => {
    if (!id) return

    try {
      setLoading(true)
      setError(null)
      const data = await categoryService.getCategoryById(id)
      setCategory(data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取分类失败'
      setError(errorMessage)
      console.error('获取分类失败:', err)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    refreshCategory()
  }, [refreshCategory])

  return {
    category,
    loading,
    error,
    refreshCategory
  }
}