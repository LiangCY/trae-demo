'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ColorOption {
  name: string;
  value: string;
  hsl: string;
}

const colorOptions: ColorOption[] = [
  { name: '红色', value: 'red', hsl: '0 84% 60%' },
  { name: '橙色', value: 'orange', hsl: '25 95% 53%' },
  { name: '黄色', value: 'yellow', hsl: '48 96% 53%' },
  { name: '绿色', value: 'green', hsl: '142 76% 36%' },
  { name: '青色', value: 'cyan', hsl: '189 94% 43%' },
  { name: '蓝色', value: 'blue', hsl: '217 91% 60%' },
  { name: '紫色', value: 'purple', hsl: '262 83% 58%' },
  { name: '粉色', value: 'pink', hsl: '330 81% 60%' },
];

interface ColorPickerProps {
  selectedColor?: string;
  onColorChange: (color: ColorOption) => void;
  className?: string;
}

export function ColorPicker({ selectedColor, onColorChange, className }: ColorPickerProps) {
  return (
    <div className={cn('grid grid-cols-3 gap-2', className)}>
      {colorOptions.map((color) => (
        <Button
          key={color.value}
          variant="outline"
          size="sm"
          className={cn(
            'h-12 flex flex-col items-center justify-center gap-1 relative',
            selectedColor === color.value && 'ring-2 ring-primary'
          )}
          onClick={() => onColorChange(color)}
        >
          <div
            className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
            style={{ backgroundColor: `hsl(${color.hsl})` }}
          />
          <span className="text-xs text-muted-foreground">{color.name}</span>
          {selectedColor === color.value && (
            <Check className="absolute top-1 right-1 h-3 w-3 text-primary" />
          )}
        </Button>
      ))}
    </div>
  );
}