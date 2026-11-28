import { Outlet } from 'react-router-dom';
import { Brand } from '@/components/common/branding/Brand';
import { ThemeToggle } from '@/components/common/theme/ThemeToggle';

/**
 * Clean authentication layout without application navigation.
 */
export function AuthLayout({ children }) {
  return (
    <div className="bg-bg-canvas text-text-primary flex min-h-screen flex-col justify-between p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <Brand size="default" />
        <ThemeToggle />
      </div>

      <main className="mx-auto flex w-full max-w-md flex-1 items-center justify-center py-8">
        {children || <Outlet />}
      </main>

      <footer className="text-text-muted text-center text-xs">
        AgriVent IoT • Hệ thống quản lý thông gió chuồng chăn nuôi thông minh
      </footer>
    </div>
  );
}
