'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeColor = 'red' | 'orange' | 'yellow' | 'green' | 'cyan' | 'blue' | 'purple' | 'pink';

interface ThemeColorStore {
  themeColor: ThemeColor;
  setThemeColor: (color: ThemeColor) => void;
  applyThemeColor: (color: ThemeColor) => void;
}

const colorMappings: Record<ThemeColor, {
  primary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  accent: string;
  accentForeground: string;
  ring: string;
}> = {
  red: {
    primary: '0 84% 60%',
    primaryContainer: '0 84% 95%',
    onPrimaryContainer: '0 84% 13%',
    accent: '0 84% 95%',
    accentForeground: '0 84% 13%',
    ring: '0 84% 60%',
  },
  orange: {
    primary: '25 95% 53%',
    primaryContainer: '25 95% 95%',
    onPrimaryContainer: '25 95% 13%',
    accent: '25 95% 95%',
    accentForeground: '25 95% 13%',
    ring: '25 95% 53%',
  },
  yellow: {
    primary: '48 96% 53%',
    primaryContainer: '48 96% 95%',
    onPrimaryContainer: '48 96% 13%',
    accent: '48 96% 95%',
    accentForeground: '48 96% 13%',
    ring: '48 96% 53%',
  },
  green: {
    primary: '142 76% 36%',
    primaryContainer: '142 76% 95%',
    onPrimaryContainer: '142 76% 13%',
    accent: '142 76% 95%',
    accentForeground: '142 76% 13%',
    ring: '142 76% 36%',
  },
  cyan: {
    primary: '189 94% 43%',
    primaryContainer: '189 94% 95%',
    onPrimaryContainer: '189 94% 13%',
    accent: '189 94% 95%',
    accentForeground: '189 94% 13%',
    ring: '189 94% 43%',
  },
  blue: {
    primary: '217 91% 60%',
    primaryContainer: '217 91% 95%',
    onPrimaryContainer: '217 91% 13%',
    accent: '217 91% 95%',
    accentForeground: '217 91% 13%',
    ring: '217 91% 60%',
  },
  purple: {
    primary: '262 83% 58%',
    primaryContainer: '262 83% 95%',
    onPrimaryContainer: '262 83% 13%',
    accent: '262 83% 95%',
    accentForeground: '262 83% 13%',
    ring: '262 83% 58%',
  },
  pink: {
    primary: '330 81% 60%',
    primaryContainer: '330 81% 95%',
    onPrimaryContainer: '330 81% 13%',
    accent: '330 81% 95%',
    accentForeground: '330 81% 13%',
    ring: '330 81% 60%',
  },

};

const darkColorMappings: Record<ThemeColor, {
  primary: string;
  primaryForeground: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  accent: string;
  accentForeground: string;
  ring: string;
}> = {
  red: {
    primary: '0 84% 60%',
    primaryForeground: '0 84% 13%',
    primaryContainer: '0 84% 20%',
    onPrimaryContainer: '0 84% 90%',
    accent: '0 84% 20%',
    accentForeground: '0 84% 90%',
    ring: '0 84% 60%',
  },
  orange: {
    primary: '25 95% 53%',
    primaryForeground: '25 95% 13%',
    primaryContainer: '25 95% 20%',
    onPrimaryContainer: '25 95% 90%',
    accent: '25 95% 20%',
    accentForeground: '25 95% 90%',
    ring: '25 95% 53%',
  },
  yellow: {
    primary: '48 96% 53%',
    primaryForeground: '48 96% 13%',
    primaryContainer: '48 96% 20%',
    onPrimaryContainer: '48 96% 90%',
    accent: '48 96% 20%',
    accentForeground: '48 96% 90%',
    ring: '48 96% 53%',
  },
  green: {
    primary: '142 76% 36%',
    primaryForeground: '142 76% 13%',
    primaryContainer: '142 76% 20%',
    onPrimaryContainer: '142 76% 90%',
    accent: '142 76% 20%',
    accentForeground: '142 76% 90%',
    ring: '142 76% 36%',
  },
  cyan: {
    primary: '189 94% 43%',
    primaryForeground: '189 94% 13%',
    primaryContainer: '189 94% 20%',
    onPrimaryContainer: '189 94% 90%',
    accent: '189 94% 20%',
    accentForeground: '189 94% 90%',
    ring: '189 94% 43%',
  },
  blue: {
    primary: '217 91% 60%',
    primaryForeground: '217 91% 13%',
    primaryContainer: '217 91% 20%',
    onPrimaryContainer: '217 91% 90%',
    accent: '217 91% 20%',
    accentForeground: '217 91% 90%',
    ring: '217 91% 60%',
  },
  purple: {
    primary: '262 83% 58%',
    primaryForeground: '262 83% 13%',
    primaryContainer: '262 83% 20%',
    onPrimaryContainer: '262 83% 90%',
    accent: '262 83% 20%',
    accentForeground: '262 83% 90%',
    ring: '262 83% 58%',
  },
  pink: {
    primary: '330 81% 60%',
    primaryForeground: '330 81% 13%',
    primaryContainer: '330 81% 20%',
    onPrimaryContainer: '330 81% 90%',
    accent: '330 81% 20%',
    accentForeground: '330 81% 90%',
    ring: '330 81% 60%',
  },

};

export const useThemeColorStore = create<ThemeColorStore>()(
  persist(
    (set, get) => ({
      themeColor: 'red',
      
      setThemeColor: (color: ThemeColor) => {
        set({ themeColor: color });
        get().applyThemeColor(color);
      },
      
      applyThemeColor: (color: ThemeColor) => {
        if (typeof window === 'undefined') return;
        
        const root = document.documentElement;
        const lightColors = colorMappings[color];
        const darkColors = darkColorMappings[color];
        
        // 检查颜色映射是否存在
        if (!lightColors || !darkColors) {
          console.error(`Theme color "${color}" not found in color mappings`);
          return;
        }
        
        // 应用浅色主题颜色
        root.style.setProperty('--primary', lightColors.primary);
        root.style.setProperty('--primary-container', lightColors.primaryContainer);
        root.style.setProperty('--on-primary-container', lightColors.onPrimaryContainer);
        root.style.setProperty('--accent', lightColors.accent);
        root.style.setProperty('--accent-foreground', lightColors.accentForeground);
        root.style.setProperty('--ring', lightColors.ring);
        
        // 创建或更新深色主题样式
        let darkStyleElement = document.getElementById('dynamic-dark-theme');
        if (!darkStyleElement) {
          darkStyleElement = document.createElement('style');
          darkStyleElement.id = 'dynamic-dark-theme';
          document.head.appendChild(darkStyleElement);
        }
        
        darkStyleElement.textContent = `
          .dark {
            --primary: ${darkColors.primary};
            --primary-foreground: ${darkColors.primaryForeground};
            --primary-container: ${darkColors.primaryContainer};
            --on-primary-container: ${darkColors.onPrimaryContainer};
            --accent: ${darkColors.accent};
            --accent-foreground: ${darkColors.accentForeground};
            --ring: ${darkColors.ring};
          }
        `;
      },
    }),
    {
      name: 'theme-color-storage',
      onRehydrateStorage: () => (state) => {
        // 在状态恢复后应用主题色
        if (state && typeof window !== 'undefined') {
          setTimeout(() => {
            state.applyThemeColor(state.themeColor);
          }, 0);
        }
      },
    }
  )
);

// 初始化主题色（用于首次访问或没有存储状态的情况）
if (typeof window !== 'undefined') {
  // 确保在 DOM 加载后初始化
  const initThemeColor = () => {
    const store = useThemeColorStore.getState();
    store.applyThemeColor(store.themeColor);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initThemeColor);
  } else {
    initThemeColor();
  }
}