import { supabase, User, AuthState, isSupabaseConfigured } from './supabase'
import { AuthError, Session } from '@supabase/supabase-js'

export class SupabaseAuthService {
  private static instance: SupabaseAuthService;

  static getInstance(): SupabaseAuthService {
    if (!SupabaseAuthService.instance) {
      SupabaseAuthService.instance = new SupabaseAuthService();
    }
    return SupabaseAuthService.instance;
  }

  /**
   * 检查 Supabase 配置
   */
  private checkConfiguration(): { success: boolean; error?: string } {
    if (!isSupabaseConfigured) {
      return {
        success: false,
        error: 'Supabase 未配置。请在 .env.local 文件中设置正确的 NEXT_PUBLIC_SUPABASE_URL 和 NEXT_PUBLIC_SUPABASE_ANON_KEY'
      }
    }
    return { success: true }
  }

  /**
   * 注册新用户
   */
  async register(email: string, password: string, username?: string): Promise<{ 
    success: boolean; 
    user?: User; 
    error?: string 
  }> {
    const configCheck = this.checkConfiguration()
    if (!configCheck.success) {
      return configCheck
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: username || email.split('@')[0]
          }
        }
      })

      if (error) {
        return { 
          success: false, 
          error: this.getErrorMessage(error) 
        }
      }

      if (data.user) {
        const user: User = {
          id: data.user.id,
          email: data.user.email!,
          username: data.user.user_metadata?.username || email.split('@')[0],
          created_at: data.user.created_at
        }
        
        return { 
          success: true, 
          user 
        }
      }

      return { 
        success: false, 
        error: '注册失败，请重试' 
      }
    } catch (error) {
      console.error('Registration error:', error)
      return { 
        success: false, 
        error: '注册失败，请重试' 
      }
    }
  }

  /**
   * 用户登录
   */
  async login(email: string, password: string): Promise<{ 
    success: boolean; 
    user?: User; 
    error?: string 
  }> {
    const configCheck = this.checkConfiguration()
    if (!configCheck.success) {
      return configCheck
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        return { 
          success: false, 
          error: this.getErrorMessage(error) 
        }
      }

      if (data.user) {
        const user: User = {
          id: data.user.id,
          email: data.user.email!,
          username: data.user.user_metadata?.username || data.user.email!.split('@')[0],
          created_at: data.user.created_at
        }
        
        return { 
          success: true, 
          user 
        }
      }

      return { 
        success: false, 
        error: '登录失败，请重试' 
      }
    } catch (error) {
      console.error('Login error:', error)
      return { 
        success: false, 
        error: '登录失败，请重试' 
      }
    }
  }

  /**
   * 用户登出
   */
  async logout(): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        return { 
          success: false, 
          error: this.getErrorMessage(error) 
        }
      }

      return { success: true }
    } catch (error) {
      console.error('Logout error:', error)
      return { 
        success: false, 
        error: '登出失败，请重试' 
      }
    }
  }

  /**
   * 获取当前用户
   */
  async getCurrentUser(): Promise<User | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        return {
          id: user.id,
          email: user.email!,
          username: user.user_metadata?.username || user.email!.split('@')[0],
          created_at: user.created_at
        }
      }

      return null
    } catch (error) {
      console.error('Get current user error:', error)
      return null
    }
  }

  /**
   * 获取当前会话
   */
  async getSession(): Promise<Session | null> {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      return session
    } catch (error) {
      console.error('Get session error:', error)
      return null
    }
  }

  /**
   * 检查用户是否已认证
   */
  async isAuthenticated(): Promise<boolean> {
    const session = await this.getSession()
    return !!session
  }

  /**
   * 监听认证状态变化
   */
  onAuthStateChange(callback: (user: User | null) => void) {
    return supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const user: User = {
          id: session.user.id,
          email: session.user.email!,
          username: session.user.user_metadata?.username || session.user.email!.split('@')[0],
          created_at: session.user.created_at
        }
        callback(user)
      } else {
        callback(null)
      }
    })
  }

  /**
   * 重置密码
   */
  async resetPassword(email: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`
      })

      if (error) {
        return { 
          success: false, 
          error: this.getErrorMessage(error) 
        }
      }

      return { success: true }
    } catch (error) {
      console.error('Reset password error:', error)
      return { 
        success: false, 
        error: '重置密码失败，请重试' 
      }
    }
  }

  /**
   * 更新用户信息
   */
  async updateUser(updates: { username?: string; email?: string }): Promise<{ 
    success: boolean; 
    user?: User; 
    error?: string 
  }> {
    try {
      const { data, error } = await supabase.auth.updateUser({
        email: updates.email,
        data: {
          username: updates.username
        }
      })

      if (error) {
        return { 
          success: false, 
          error: this.getErrorMessage(error) 
        }
      }

      if (data.user) {
        const user: User = {
          id: data.user.id,
          email: data.user.email!,
          username: data.user.user_metadata?.username || data.user.email!.split('@')[0],
          created_at: data.user.created_at
        }
        
        return { 
          success: true, 
          user 
        }
      }

      return { 
        success: false, 
        error: '更新用户信息失败' 
      }
    } catch (error) {
      console.error('Update user error:', error)
      return { 
        success: false, 
        error: '更新用户信息失败，请重试' 
      }
    }
  }

  /**
   * 转换错误信息为中文
   */
  private getErrorMessage(error: AuthError): string {
    const message = error.message.toLowerCase();
    
    // 登录相关错误
    if (message.includes('invalid login credentials') || 
        message.includes('invalid email or password')) {
      return '邮箱或密码错误，请检查后重试'
    }
    
    // 注册相关错误
    if (message.includes('user already registered') || 
        message.includes('email address already registered')) {
      return '该邮箱已被注册，请使用其他邮箱或直接登录'
    }
    
    // 密码相关错误
    if (message.includes('password should be at least 6 characters')) {
      return '密码长度至少需要6位字符'
    }
    
    if (message.includes('password is too weak')) {
      return '密码强度不够，请使用更复杂的密码'
    }
    
    // 邮箱相关错误
    if (message.includes('unable to validate email address') || 
        message.includes('invalid format')) {
      return '邮箱格式不正确，请输入有效的邮箱地址'
    }
    
    if (message.includes('email not confirmed')) {
      return '请先验证您的邮箱地址'
    }
    
    // 网络相关错误
    if (message.includes('network') || message.includes('fetch')) {
      return '网络连接失败，请检查网络后重试'
    }
    
    // 服务器相关错误
    if (message.includes('server') || message.includes('internal')) {
      return '服务器暂时不可用，请稍后重试'
    }
    
    // 频率限制错误
    if (message.includes('rate limit') || message.includes('too many')) {
      return '操作过于频繁，请稍后再试'
    }
    
    // 会话相关错误
    if (message.includes('session') || message.includes('token')) {
      return '登录状态已过期，请重新登录'
    }
    
    // 权限相关错误
    if (message.includes('unauthorized') || message.includes('forbidden')) {
      return '没有权限执行此操作'
    }
    
    // 默认错误处理
    switch (error.message) {
      case 'Invalid login credentials':
        return '邮箱或密码错误'
      case 'User already registered':
        return '用户已存在'
      case 'Password should be at least 6 characters':
        return '密码长度至少6位'
      case 'Unable to validate email address: invalid format':
        return '邮箱格式不正确'
      case 'Email not confirmed':
        return '请先验证邮箱'
      case 'Invalid email or password':
        return '邮箱或密码错误'
      default:
        // 如果是英文错误信息，提供通用的中文提示
        if (/^[a-zA-Z\s]+$/.test(error.message)) {
          return '操作失败，请重试'
        }
        return error.message || '操作失败，请重试'
    }
  }
}

export const supabaseAuthService = SupabaseAuthService.getInstance()