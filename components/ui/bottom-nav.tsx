'use client';

import { ReactNode, useState } from 'react';
import { cn } from '@/lib/utils';

interface BottomNavItem {
  id: string;
  label: string;
  icon: ReactNode;
  activeIcon?: ReactNode;
  badge?: number;
}

interface BottomNavProps {
  items: BottomNavItem[];
  activeItem: string;
  onItemChange: (itemId: string) => void;
  className?: string;
}

export function BottomNav({ items, activeItem, onItemChange, className }: BottomNavProps) {
  return (
    <nav className={cn(
      "fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border",
      "safe-area-inset-bottom", // iOS safe area support
      className
    )}>
      <div className="flex items-center justify-center px-2 py-2 pb-safe">
        {items.map((item, index) => {
          const isActive = activeItem === item.id;
          const isAddButton = item.id === 'add';
          const IconComponent = isActive && item.activeIcon ? item.activeIcon : item.icon;
          
          return (
            <button
              key={item.id}
              onClick={() => onItemChange(item.id)}
              className={cn(
                "flex flex-col items-center justify-center min-w-0 px-3 py-2 transition-all duration-200 relative",
                "touch-manipulation select-none",
                isAddButton 
                  ? "text-primary-foreground mx-4" // Add button gets more space and never shows as active
                  : isActive 
                    ? "text-primary bg-primary/10 rounded-lg flex-1" 
                    : "text-muted-foreground rounded-lg flex-1"
              )}
            >
              <div className="relative mb-1">
                <div className={cn(
                  "transition-transform duration-200",
                  isAddButton 
                    ? "w-10 h-10 bg-primary rounded-full flex items-center justify-center scale-100 active:scale-95 shadow-md" // Add button has circular background
                    : isActive 
                      ? "scale-110" 
                      : "scale-100"
                )}>
                  {IconComponent}
                </div>
                {item.badge && item.badge > 0 && (
                  <div className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                    {item.badge > 99 ? '99+' : item.badge}
                  </div>
                )}
              </div>
              <span className={cn(
                "text-xs font-medium truncate max-w-full transition-colors",
                isAddButton 
                  ? "text-primary font-semibold" // Add button label is always primary and bolder
                  : isActive 
                    ? "text-primary" 
                    : "text-muted-foreground"
              )}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

// Hook for managing bottom navigation state
export function useBottomNav(initialItem: string) {
  const [activeItem, setActiveItem] = useState(initialItem);
  
  const handleItemChange = (itemId: string) => {
    setActiveItem(itemId);
  };
  
  return {
    activeItem,
    handleItemChange,
  };
}