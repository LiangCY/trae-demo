import { CategoryFormData } from '@/types/expense'

export interface PresetCategory extends CategoryFormData {
  id: string
  isPreset: true
}

export const PRESET_CATEGORIES: PresetCategory[] = [
  {
    id: 'preset-food',
    name: '餐饮',
    color: '#EF4444',
    icon: '🍽️',
    isPreset: true
  },
  {
    id: 'preset-transport',
    name: '交通',
    color: '#3B82F6',
    icon: '🚗',
    isPreset: true
  },
  {
    id: 'preset-shopping',
    name: '购物',
    color: '#10B981',
    icon: '🛍️',
    isPreset: true
  },
  {
    id: 'preset-entertainment',
    name: '娱乐',
    color: '#F59E0B',
    icon: '🎬',
    isPreset: true
  },
  {
    id: 'preset-medical',
    name: '医疗',
    color: '#8B5CF6',
    icon: '🏥',
    isPreset: true
  },
  {
    id: 'preset-education',
    name: '教育',
    color: '#06B6D4',
    icon: '📚',
    isPreset: true
  },
  {
    id: 'preset-housing',
    name: '住房',
    color: '#84CC16',
    icon: '🏠',
    isPreset: true
  },
  {
    id: 'preset-utilities',
    name: '水电费',
    color: '#F97316',
    icon: '💡',
    isPreset: true
  },
  {
    id: 'preset-communication',
    name: '通讯',
    color: '#8B5CF6',
    icon: '📱',
    isPreset: true
  },
  {
    id: 'preset-fitness',
    name: '健身',
    color: '#22C55E',
    icon: '🏃',
    isPreset: true
  },
  {
    id: 'preset-travel',
    name: '旅行',
    color: '#06B6D4',
    icon: '✈️',
    isPreset: true
  },
  {
    id: 'preset-gifts',
    name: '礼品',
    color: '#EC4899',
    icon: '🎁',
    isPreset: true
  },
  {
    id: 'preset-pets',
    name: '宠物',
    color: '#F59E0B',
    icon: '🐕',
    isPreset: true
  },
  {
    id: 'preset-beauty',
    name: '美容',
    color: '#EC4899',
    icon: '💄',
    isPreset: true
  },
  {
    id: 'preset-investment',
    name: '投资',
    color: '#059669',
    icon: '📈',
    isPreset: true
  },
  {
    id: 'preset-other',
    name: '其他',
    color: '#6B7280',
    icon: '📝',
    isPreset: true
  }
]

/**
 * 根据名称获取预设分类
 */
export function getPresetCategoryByName(name: string): PresetCategory | undefined {
  return PRESET_CATEGORIES.find(category => category.name === name)
}

/**
 * 检查是否为预设分类ID
 */
export function isPresetCategoryId(id: string): boolean {
  return id.startsWith('preset-')
}

/**
 * 根据ID获取预设分类
 */
export function getPresetCategoryById(id: string): PresetCategory | undefined {
  return PRESET_CATEGORIES.find(category => category.id === id)
}