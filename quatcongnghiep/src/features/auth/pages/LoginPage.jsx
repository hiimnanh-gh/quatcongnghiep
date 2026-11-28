import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function LoginPage() {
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
      </div>
    </CardContainer>
  );
}

export default LoginPage;
