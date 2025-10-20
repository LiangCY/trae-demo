'use client';

import { useState } from 'react';
import { CategoryList } from '@/components/category/category-list';
import { CategoryForm } from '@/components/category/category-form';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { Category } from '@/types/expense';

export default function TestCategoriesPage() {
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | undefined>();

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingCategory(undefined);
  };

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">分类管理测试</h1>
        <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          添加分类
        </Button>
      </div>

      <CategoryList 
        onEdit={handleEdit} 
        onAddCategory={() => setShowForm(true)}
      />

      <Modal
        isOpen={showForm}
        onClose={handleCloseForm}
        title={editingCategory ? '编辑分类' : '添加分类'}
      >
        <CategoryForm
          initialData={editingCategory}
          onSuccess={handleCloseForm}
        />
      </Modal>
    </div>
  );
}