'use client';

import { useExpenseStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useConfirmDialog } from '@/components/ui/confirm-dialog';
import { Pencil, Trash2, Loader2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Category } from '@/types/expense';
import { PRESET_CATEGORIES } from '@/lib/preset-categories';

interface CategoryListProps {
  onEdit?: (category: Category) => void;
  onCreateFromPreset?: (presetName: string) => void;
  onAddCategory?: () => void;
}

export function CategoryList({ onEdit, onCreateFromPreset, onAddCategory }: CategoryListProps) {
  const { categories, isLoading: loading, deleteCategory, addCategory } = useExpenseStore();
  const { showConfirm, ConfirmDialog } = useConfirmDialog();

  const handleCreateFromPreset = async (presetName: string) => {
    const preset = PRESET_CATEGORIES.find(p => p.name === presetName);
    if (!preset) return;

    try {
      await addCategory({
        name: preset.name,
        color: preset.color,
        icon: preset.icon
      });
      toast.success(`分类"${preset.name}"已添加`);
      onCreateFromPreset?.(presetName);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '添加分类失败');
    }
  };

  const handleDelete = (id: string, name: string) => {
    showConfirm({
      title: '删除分类',
      message: `确定要删除分类"${name}"吗？此操作无法撤销。`,
      variant: 'destructive',
      confirmText: '删除',
      onConfirm: async () => {
        try {
          await deleteCategory(id);
          toast.success('分类已删除');
        } catch (error) {
          toast.error(error instanceof Error ? error.message : '删除分类失败');
        }
      }
    });
  };

  if (loading) {
    return (
      <Card className="border-0 shadow-none">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>分类管理</CardTitle>
            {onAddCategory && (
              <Button 
                onClick={onAddCategory} 
                size="sm"
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                添加分类
              </Button>
            )}
          </div>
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



  return (
    <Card className="border-0 shadow-none">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>分类管理</CardTitle>
          {onAddCategory && (
            <Button 
              onClick={onAddCategory} 
              size="sm"
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              添加分类
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {categories.length === 0 ? (
          <div className="space-y-6">
            <div className="text-center py-4 text-muted-foreground">
              暂无自定义分类
            </div>
            
            <div>
              <h3 className="text-sm font-medium mb-3">推荐预设分类</h3>
              <p className="text-xs text-muted-foreground mb-4">
                点击下方分类快速添加到你的分类列表
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {PRESET_CATEGORIES.slice(0, 12).map((preset) => (
                  <button
                    key={preset.id}
                    className="flex items-center gap-2 p-2 text-sm rounded-lg border border-border hover:bg-muted/50 active:bg-muted transition-colors touch-manipulation"
                    onClick={() => handleCreateFromPreset(preset.name)}
                  >
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs flex-shrink-0"
                      style={{ backgroundColor: preset.color }}
                    >
                      {preset.icon || preset.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{preset.name}</div>
                    </div>
                    <Plus className="h-4 w-4 text-muted-foreground" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {categories.map((category) => {
                return (
                  <div
                    key={category.id}
                    className="px-3 py-2 border border-border rounded-lg active:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-2 flex-1 min-w-0">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-base flex-shrink-0"
                          style={{ backgroundColor: category.color }}
                        >
                          {category.icon || category.name.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-base truncate">{category.name}</div>
                        </div>
                      </div>
                      
                      <div className="flex space-x-1 flex-shrink-0 ml-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onEdit?.(category)}
                          className="h-9 w-9 touch-manipulation"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(category.id, category.name)}
                          className="h-9 w-9 text-destructive touch-manipulation"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* 添加更多分类的快捷选项 */}
            <div className="border-t border-border pt-4">
              <h4 className="text-sm font-medium mb-3 text-muted-foreground">快速添加更多分类</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {PRESET_CATEGORIES
                  .filter(preset => !categories.some(cat => cat.name === preset.name))
                  .slice(0, 8)
                  .map((preset) => (
                    <button
                      key={preset.id}
                      className="flex items-center gap-2 p-2 text-sm rounded-lg border border-border hover:bg-muted/50 active:bg-muted transition-colors touch-manipulation"
                      onClick={() => handleCreateFromPreset(preset.name)}
                    >
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs flex-shrink-0"
                        style={{ backgroundColor: preset.color }}
                      >
                        {preset.icon || preset.name.charAt(0)}
                      </div>
                      <span className="truncate">{preset.name}</span>
                      <Plus className="h-3 w-3 text-muted-foreground" />
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}
      </CardContent>
      {ConfirmDialog}
    </Card>
  );
}