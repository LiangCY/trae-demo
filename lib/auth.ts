export interface User {
  id: string;
  username: string;
  createdAt: Date;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AUTH_STORAGE_KEY = 'expense-app-auth';
const USERS_STORAGE_KEY = 'expense-app-users';

export class AuthService {
  private static instance: AuthService;

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  private hashPassword(password: string): string {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString();
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private getUsers(): Record<string, { id: string; username: string; passwordHash: string; createdAt: string }> {
    try {
      const users = localStorage.getItem(USERS_STORAGE_KEY);
      return users ? JSON.parse(users) : {};
    } catch {
      return {};
    }
  }

  private saveUsers(users: Record<string, { id: string; username: string; passwordHash: string; createdAt: string }>): void {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch (error) {
      console.error('Failed to save users:', error);
    }
  }

  async register(username: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      const users = this.getUsers();
      
      if (users[username]) {
        return { success: false, error: '用户名已存在' };
      }

      const user: User = {
        id: this.generateId(),
        username,
        createdAt: new Date(),
      };

      users[username] = {
        id: user.id,
        username,
        passwordHash: this.hashPassword(password),
        createdAt: user.createdAt.toISOString(),
      };

      this.saveUsers(users);
      this.setCurrentUser(user);

      return { success: true, user };
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: '注册失败' };
    }
  }

  async login(username: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      const users = this.getUsers();
      const userData = users[username];

      if (!userData || userData.passwordHash !== this.hashPassword(password)) {
        return { success: false, error: '用户名或密码错误' };
      }

      const user: User = {
        id: userData.id,
        username: userData.username,
        createdAt: new Date(userData.createdAt),
      };

      this.setCurrentUser(user);

      return { success: true, user };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: '登录失败' };
    }
  }

  logout(): void {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  getCurrentUser(): User | null {
    try {
      const authData = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!authData) return null;

      const { user } = JSON.parse(authData);
      return {
        ...user,
        createdAt: new Date(user.createdAt),
      };
    } catch {
      return null;
    }
  }

  private setCurrentUser(user: User): void {
    try {
      const authData = {
        user: {
          ...user,
          createdAt: user.createdAt.toISOString(),
        },
        timestamp: new Date().toISOString(),
      };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
    } catch (error) {
      console.error('Failed to set current user:', error);
    }
  }

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }
}

export const authService = AuthService.getInstance();