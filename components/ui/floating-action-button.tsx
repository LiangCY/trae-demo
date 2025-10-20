'use client';

import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Button } from './button';

interface FloatingActionButtonProps {
  onClick: () => void;
  icon: ReactNode;
  label?: string;
  className?: string;
  variant?: 'default' | 'secondary';
}

export function FloatingActionButton({ 
  onClick, 
  icon, 
  label, 
  className,
  variant = 'default'
}: FloatingActionButtonProps) {
  return (
    <Button
      onClick={onClick}
      className={cn(
        "fixed bottom-20 right-4 z-40 h-14 w-14 rounded-full",
        "shadow-[var(--elevation-3)] hover:shadow-[var(--elevation-4)]",
        "transition-all duration-300 hover:scale-110 active:scale-95",
        "touch-manipulation select-none",
        variant === 'default' && "bg-primary text-primary-foreground hover:bg-primary/90",
        variant === 'secondary' && "bg-secondary-container text-on-secondary-container hover:bg-secondary-container/80",
        className
      )}
      size="icon"
      aria-label={label}
    >
      {icon}
    </Button>
  );
}