'use client';

import { useState } from 'react';
import { useExpenseStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Category } from '@/types/expense';
import { PRESET_CATEGORIES, PresetCategory } from '@/lib/preset-categories';

interface CategoryFormProps {
  onSuccess?: () => void;
  initialData?: Category;
}

const colorOptions = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16',
  '#22c55e', '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9',
  '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef',
  '#ec4899', '#f43f5e', '#6b7280', '#374151', '#1f2937'
];

const iconOptions = [
  '🍽️', '🚗', '🛍️', '🎬', '🏥', '📚', '🏠', '📝',
  '💰', '🎯', '🎨', '🏃', '🎵', '📱', '💻', '🎮',
  '✈️', '🏖️', '🎂', '🎁', '🧾', '💡', '🔧', '🌟'
];

export function CategoryForm({ onSuccess, initialData }: CategoryFormProps) {
  const { addCategory, updateCategory } = useExpenseStore();
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    color: initialData?.color || colorOptions[0],
    icon: initialData?.icon || iconOptions[0],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePresetSelect = (preset: PresetCategory) => {
    setFormData({
      name: preset.name,
      color: preset.color,
      icon: preset.icon || iconOptions[0],
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('请输入分类名称');
      return;
    }

    const categoryData = {
      name: formData.name.trim(),
      color: formData.color,
      icon: formData.icon,
    };

    setIsSubmitting(true);
    try {
      if (initialData) {
        await updateCategory(initialData.id, categoryData);
        toast.success('分类已更新');
      } else {
        await addCategory(categoryData);
        toast.success('分类已添加');
      }

      if (!initialData) {
        setFormData({
          name: '',
          color: colorOptions[0],
          icon: iconOptions[0],
        });
      }

      onSuccess?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '操作失败');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-4 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          {!initialData && (
            <div>
              <label className="block text-sm font-medium mb-3">
                快速选择预设分类
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 mb-4">
                {PRESET_CATEGORIES.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className="flex items-center gap-2 p-2 text-sm rounded-lg border border-border hover:bg-muted/50 active:bg-muted transition-colors touch-manipulation"
                    onClick={() => handlePresetSelect(preset)}
                  >
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs flex-shrink-0"
                      style={{ backgroundColor: preset.color }}
                    >
                      {preset.icon || preset.name.charAt(0)}
                    </div>
                    <span className="truncate">{preset.name}</span>
                  </button>
                ))}
              </div>
              <div className="border-t border-border pt-4">
                <p className="text-xs text-muted-foreground mb-3">
                  或者自定义分类：
                </p>
              </div>
            </div>
          )}

          <div>
            <label htmlFor="name" className="block text-sm font-medium mb-2">
              分类名称 *
            </label>
            <Input
              id="name"
              type="text"
              placeholder="输入分类名称"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="h-12"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-3">
              选择图标
            </label>
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
              {iconOptions.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  className={`p-3 text-xl rounded-lg border-2 active:bg-muted transition-colors touch-manipulation ${
                    formData.icon === icon ? 'border-primary bg-primary/10' : 'border-border'
                  }`}
                  onClick={() => setFormData({ ...formData, icon })}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-3">
              选择颜色
            </label>
            <div className="grid grid-cols-8 sm:grid-cols-10 gap-2">
              {colorOptions.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`w-10 h-10 rounded-full border-2 active:scale-95 transition-transform touch-manipulation ${
                    formData.color === color ? 'border-gray-800 scale-110' : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: color }}
                  onClick={() => setFormData({ ...formData, color })}
                />
              ))}
            </div>
          </div>

          <div className="p-4 border rounded-lg bg-muted/50">
            <div className="text-sm font-medium mb-3">预览</div>
            <div className="flex items-center space-x-3">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold text-lg"
                style={{ backgroundColor: formData.color }}
              >
                {formData.icon}
              </div>
              <span className="font-medium text-base">
                {formData.name || '分类名称'}
              </span>
            </div>
          </div>

          <Button type="submit" className="w-full h-12 text-base" disabled={isSubmitting}>
            {isSubmitting ? '处理中...' : (initialData ? '更新分类' : '添加分类')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}