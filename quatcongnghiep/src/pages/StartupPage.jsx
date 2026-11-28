import { Fan } from 'lucide-react';
import { ThemeToggle } from '@/components/common/theme/ThemeToggle';
import { envConfig } from '@/config/envConfig';

/**
 * Minimal startup screen verifying the AgriVent IoT frontend foundation.
 */
export function StartupPage() {
  return (
    <main className="bg-bg-canvas text-text-primary flex min-h-screen flex-col items-center justify-center px-6 py-12">
      <section className="border-border-subtle bg-bg-surface w-full max-w-lg rounded-2xl border p-8 shadow-[var(--shadow-card)]">
        <div className="mb-6 flex items-center justify-between">
          <div className="bg-brand-primary-subtle text-brand-primary flex h-12 w-12 items-center justify-center rounded-xl">
            <Fan className="h-6 w-6" aria-hidden="true" />
          </div>
          <ThemeToggle />
        </div>

        <h1 className="text-text-primary text-2xl font-bold tracking-tight">
          {envConfig.VITE_APP_NAME}
        </h1>
        <p className="text-text-secondary mt-2 text-sm leading-relaxed">
          Nền tảng giám sát và điều khiển hệ thống thông gió chuồng trại chăn nuôi thông minh.
        </p>

        <div className="border-border-subtle bg-bg-muted mt-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-xs">
          <span className="text-text-secondary font-medium">Trạng thái khởi tạo</span>
          <span className="text-status-running font-mono font-medium">
            Sẵn sàng • {envConfig.VITE_APP_ENV}
          </span>
        </div>
      </section>
    </main>
  );
}
