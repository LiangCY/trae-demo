'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { ColorPicker, ColorOption } from '@/components/ui/color-picker';
import { useThemeColorStore } from '@/lib/theme-color';
import { useExpenseStore } from '@/lib/store';
import { User, Palette, Settings, LogOut } from 'lucide-react';
import { toast } from 'sonner';

export function ProfilePage() {
  const { themeColor, setThemeColor } = useThemeColorStore();
  const { user, logout } = useExpenseStore();

  const handleColorChange = (color: ColorOption) => {
    setThemeColor(color.value as any);
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('已成功退出登录');
    } catch (error) {
      toast.error('退出登录失败，请重试');
    }
  };

  return (
    <div className="space-y-4">
      {/* 用户信息卡片 */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                <User className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">{user?.username || '记账用户'}</h2>
                <p className="text-sm text-muted-foreground">{user?.email || '管理您的个人设置'}</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="flex items-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              退出登录
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 主题设置 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Palette className="h-5 w-5" />
            <span>主题设置</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 明暗主题切换 */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">外观模式</span>
              <ThemeToggle variant="tabs" />
            </div>
            <p className="text-xs text-muted-foreground">
              选择浅色、深色或跟随系统设置
            </p>
          </div>
          
          {/* 主题色选择 */}
          <div className="space-y-3">
            <span className="text-sm font-medium">主题色彩</span>
            <ColorPicker 
              selectedColor={themeColor}
              onColorChange={handleColorChange}
            />
            <p className="text-xs text-muted-foreground">
              选择您喜欢的主题色彩，将应用到整个应用
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 其他设置 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>其他设置</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center py-2">
            <span className="text-sm">数据导出</span>
            <span className="text-xs text-muted-foreground">即将推出</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-sm">数据备份</span>
            <span className="text-xs text-muted-foreground">即将推出</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-sm">隐私设置</span>
            <span className="text-xs text-muted-foreground">即将推出</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}