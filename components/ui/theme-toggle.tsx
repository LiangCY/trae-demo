'use client';

import { useEffect } from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useThemeStore, Theme } from '@/lib/theme';
import { Button } from './button';
import { cn } from '@/lib/utils';

interface ThemeToggleProps {
  variant?: 'button' | 'dropdown' | 'tabs';
  className?: string;
}

export function ThemeToggle({ variant = 'button', className }: ThemeToggleProps) {
  const { theme, setTheme, actualTheme, updateActualTheme } = useThemeStore();

  useEffect(() => {
    updateActualTheme();
  }, [updateActualTheme]);

  const themes: { value: Theme; label: string; icon: React.ReactNode }[] = [
    { value: 'light', label: '浅色', icon: <Sun className="h-4 w-4" /> },
    { value: 'dark', label: '深色', icon: <Moon className="h-4 w-4" /> },
    { value: 'system', label: '跟随系统', icon: <Monitor className="h-4 w-4" /> },
  ];

  if (variant === 'button') {
    const currentTheme = themes.find(t => t.value === theme);
    const nextTheme = themes[(themes.findIndex(t => t.value === theme) + 1) % themes.length];
    
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setTheme(nextTheme.value)}
        className={cn("h-9 w-9 p-0", className)}
        title={`当前: ${currentTheme?.label}, 点击切换到: ${nextTheme?.label}`}
      >
        {currentTheme?.icon}
      </Button>
    );
  }

  if (variant === 'tabs') {
    return (
      <div className={cn("flex bg-muted rounded-lg p-1", className)}>
        {themes.map((themeOption) => (
          <button
            key={themeOption.value}
            onClick={() => setTheme(themeOption.value)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all",
              "active:bg-background/80",
              theme === themeOption.value
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground"
            )}
          >
            {themeOption.icon}
            <span className="hidden sm:inline">{themeOption.label}</span>
          </button>
        ))}
      </div>
    );
  }

  // dropdown variant
  return (
    <div className={cn("relative", className)}>
      <select
        value={theme}
        onChange={(e) => setTheme(e.target.value as Theme)}
        className="appearance-none bg-background border border-border rounded-md px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
      >
        {themes.map((themeOption) => (
          <option key={themeOption.value} value={themeOption.value}>
            {themeOption.label}
          </option>
        ))}
      </select>
      <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
        <svg className="h-4 w-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { updateActualTheme } = useThemeStore();

  useEffect(() => {
    updateActualTheme();
  }, [updateActualTheme]);

  return <>{children}</>;
}