import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type Theme = 'light' | 'dark' | 'system';

interface ThemeStore {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  actualTheme: 'light' | 'dark';
  updateActualTheme: () => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set, get) => ({
      theme: 'system',
      actualTheme: 'light',
      
      setTheme: (theme: Theme) => {
        set({ theme });
        get().updateActualTheme();
      },
      
      updateActualTheme: () => {
        const { theme } = get();
        let actualTheme: 'light' | 'dark' = 'light';
        
        if (typeof window !== 'undefined') {
          if (theme === 'system') {
            actualTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
          } else {
            actualTheme = theme;
          }
          
          set({ actualTheme });
          
          // 应用主题到 DOM
          const root = document.documentElement;
          if (actualTheme === 'dark') {
            root.classList.add('dark');
          } else {
            root.classList.remove('dark');
          }
        } else {
          // 服务器端渲染时的默认值
          actualTheme = theme === 'dark' ? 'dark' : 'light';
          set({ actualTheme });
        }
      },
    }),
    {
      name: 'theme-storage',
      storage: typeof window !== 'undefined' ? createJSONStorage(() => localStorage) : undefined,
    }
  )
);



// 监听系统主题变化
if (typeof window !== 'undefined') {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  
  const handleChange = () => {
    const store = useThemeStore.getState();
    if (store.theme === 'system') {
      store.updateActualTheme();
    }
  };
  
  mediaQuery.addEventListener('change', handleChange);
}