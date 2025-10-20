'use client';

import { useEffect, useState } from 'react';
import { useExpenseStore } from '@/lib/store';
import { LoginForm } from './login-form';
import { SupabaseConfigCheck } from './supabase-config-check';

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const { isAuthenticated, checkAuth, login, register } = useExpenseStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        await checkAuth();
      } catch (error) {
        console.error('Auth check failed:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, [checkAuth]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-muted-foreground">正在加载...</p>
        </div>
      </div>
    );
  }

  return (
    <SupabaseConfigCheck>
      {!isAuthenticated ? (
        <LoginForm
          onLogin={login}
          onRegister={register}
        />
      ) : (
        children
      )}
    </SupabaseConfigCheck>
  );
}