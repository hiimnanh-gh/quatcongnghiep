import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { Logo } from '@/components/common/branding/Logo';
import { Button } from '@/components/ui/button';

/**
 * 403 Forbidden error page.
 */
export function ForbiddenPage() {
  return (
    <section className="border-border-default bg-bg-surface flex w-full max-w-md flex-col items-center rounded-[var(--radius-xl)] border p-8 text-center shadow-[var(--shadow-card)]">
      <Logo size="lg" className="mb-4" />
      <div className="bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)] mb-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold">
        <ShieldAlert className="h-4 w-4" aria-hidden="true" />
        <span className="font-technical">403</span>
      </div>
      <h1 className="text-page-title text-text-primary">Không có quyền truy cập</h1>
      <p className="text-text-secondary mt-2 text-sm leading-relaxed">
        Tài khoản của bạn không có quyền truy cập vào trang hoặc tài nguyên này.
      </p>
      <Button asChild className="mt-6">
        <Link to={ROUTE_PATHS.DASHBOARD}>Về trang tổng quan</Link>
      </Button>
    </section>
  );
}

export default ForbiddenPage;
