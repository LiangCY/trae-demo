'use client';

import { isSupabaseConfigured } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, ExternalLink, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface SupabaseConfigCheckProps {
  children: React.ReactNode;
}

export function SupabaseConfigCheck({ children }: SupabaseConfigCheckProps) {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('已复制到剪贴板');
  };

  if (isSupabaseConfigured) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-amber-600">
            <AlertTriangle className="h-5 w-5" />
            需要配置 Supabase
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-muted-foreground">
            <p className="mb-4">
              您的应用已升级为使用 Supabase 后端认证系统，但还需要进行配置才能正常使用。
            </p>
            <p>
              请按照以下步骤完成配置：
            </p>
          </div>

          <div className="space-y-4">
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold mb-2">1. 创建 Supabase 项目</h3>
              <p className="text-sm text-muted-foreground mb-2">
                访问 Supabase 官网创建新项目
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open('https://supabase.com', '_blank')}
                className="flex items-center gap-2"
              >
                <ExternalLink className="h-4 w-4" />
                打开 Supabase
              </Button>
            </div>

            <div className="border rounded-lg p-4">
              <h3 className="font-semibold mb-2">2. 获取项目配置</h3>
              <p className="text-sm text-muted-foreground mb-2">
                在 Supabase 项目仪表板中，进入 Settings → API，复制以下信息：
              </p>
              <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                <li>Project URL</li>
                <li>anon public key</li>
              </ul>
            </div>

            <div className="border rounded-lg p-4">
              <h3 className="font-semibold mb-2">3. 配置环境变量</h3>
              <p className="text-sm text-muted-foreground mb-3">
                在项目根目录的 <code className="bg-muted px-1 rounded">.env.local</code> 文件中设置：
              </p>
              <div className="bg-muted p-3 rounded-md font-mono text-sm">
                <div className="flex items-center justify-between mb-1">
                  <span>NEXT_PUBLIC_SUPABASE_URL=your_project_url</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard('NEXT_PUBLIC_SUPABASE_URL=your_project_url')}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
                <div className="flex items-center justify-between">
                  <span>NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard('NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key')}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <h3 className="font-semibold mb-2">4. 重启开发服务器</h3>
              <p className="text-sm text-muted-foreground mb-2">
                配置完成后，重启开发服务器以应用更改：
              </p>
              <div className="bg-muted p-2 rounded-md font-mono text-sm flex items-center justify-between">
                <span>npm run dev</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard('npm run dev')}
                >
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
              📚 需要帮助？
            </h4>
            <p className="text-sm text-blue-800 dark:text-blue-200 mb-2">
              查看项目根目录的 <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">SUPABASE_SETUP.md</code> 文件获取详细配置指南。
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open('https://supabase.com/docs/guides/getting-started/quickstarts/nextjs', '_blank')}
              className="flex items-center gap-2"
            >
              <ExternalLink className="h-4 w-4" />
              查看 Supabase 文档
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}