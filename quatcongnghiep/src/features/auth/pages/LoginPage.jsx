import { Link } from 'react-router-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LoginBrandPanel } from '@/features/auth/components/LoginBrandPanel';
import { LoginForm } from '@/features/auth/components/LoginForm';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const destination = location.state?.from?.pathname || ROUTE_PATHS.DASHBOARD;

  return (
    <CardContainer
      title="Đăng nhập hệ thống"
      description="Cổng xác thực dành cho nền tảng AgriVent IoT."
      actions={<Badge variant="info">Đang phát triển</Badge>}
      className="w-full"
    >
      <div className="space-y-4 text-sm">
        <p className="text-text-secondary leading-relaxed">
          Chức năng đăng nhập và phân quyền người dùng sẽ được hoàn thiện ở giai đoạn tiếp theo.
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            to={ROUTE_PATHS.FORGOT_PASSWORD}
            className="text-brand-primary text-xs font-medium hover:underline"
          >
            Quên mật khẩu?
          </Link>
          <Button asChild size="sm">
            <Link to={ROUTE_PATHS.DASHBOARD}>Về trang tổng quan</Link>
          </Button>
        </div>
        <section className="border-border-default bg-bg-surface grid w-full overflow-hidden rounded-[var(--radius-xl)] border shadow-[var(--shadow-card)] lg:grid-cols-[45%_55%]">
          <LoginBrandPanel />
          <div className="flex items-center justify-center p-6 sm:p-10">
            <LoginForm onSuccess={() => navigate(destination, { replace: true })} />
          </div>
        </section>
      </div>
    </CardContainer>
  );
}

export default LoginPage;
