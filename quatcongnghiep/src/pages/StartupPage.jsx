import { Fan, Moon, Sun } from 'lucide-react';
import { envConfig } from '@/config/envConfig';
import { useUiStore } from '@/stores/uiStore';

/**
 * Minimal startup screen verifying the AgriVent IoT frontend foundation.
 */
export function StartupPage() {
  const theme = useUiStore((state) => state.theme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);

  return (
    <main className="bg-bg-canvas text-text-primary flex min-h-screen flex-col items-center justify-center px-6 py-12">
      <section className="border-border-subtle bg-bg-surface w-full max-w-lg rounded-2xl border p-8 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div className="bg-brand-primary/10 text-brand-primary flex h-12 w-12 items-center justify-center rounded-xl">
            <Fan className="h-6 w-6" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'
            }
            className="border-border-subtle bg-bg-elevated text-text-secondary hover:text-text-primary inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4" aria-hidden="true" />
                <span>Chế độ sáng</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4" aria-hidden="true" />
                <span>Chế độ tối</span>
              </>
            )}
          </button>
        </div>

        <h1 className="text-text-primary text-2xl font-bold tracking-tight">
          {envConfig.VITE_APP_NAME}
        </h1>
        <p className="text-text-secondary mt-2 text-sm leading-relaxed">
          Nền tảng giám sát và điều khiển hệ thống thông gió chuồng trại chăn nuôi thông minh.
        </p>

        <div className="border-border-subtle bg-bg-elevated mt-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-xs">
          <span className="text-text-secondary font-medium">Trạng thái khởi tạo</span>
          <span className="text-status-success font-mono font-medium">
            Sẵn sàng • {envConfig.VITE_APP_ENV}
          </span>
        </div>
      </section>
    </main>
  );
}
