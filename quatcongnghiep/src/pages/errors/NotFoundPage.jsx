import { FileQuestion } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { Logo } from '@/components/common/branding/Logo';
import { Button } from '@/components/ui/button';

/**
 * 404 Not Found error page.
 */
export function NotFoundPage() {
  return (
    <section className="border-border-default bg-bg-surface flex w-full max-w-md flex-col items-center rounded-[var(--radius-xl)] border p-8 text-center shadow-[var(--shadow-card)]">
      <Logo size="lg" className="mb-4" />
      <div className="bg-bg-muted text-text-secondary mb-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold">
        <FileQuestion className="h-4 w-4" aria-hidden="true" />
        <span className="font-technical">404</span>
      </div>
      <h1 className="text-page-title text-text-primary">Không tìm thấy trang</h1>
      <p className="text-text-secondary mt-2 text-sm leading-relaxed">
        Đường dẫn bạn truy cập không tồn tại hoặc đã được di chuyển.
      </p>
      <Button asChild className="mt-6">
        <Link to={ROUTE_PATHS.DASHBOARD}>Về trang tổng quan</Link>
      </Button>
    </section>
  );
}

export default NotFoundPage;
