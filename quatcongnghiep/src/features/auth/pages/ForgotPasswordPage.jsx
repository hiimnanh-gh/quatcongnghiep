import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function ForgotPasswordPage() {
  return (
    <CardContainer
      title="Quên mật khẩu"
      description="Khôi phục quyền truy cập tài khoản AgriVent IoT."
      actions={<Badge variant="info">Đang phát triển</Badge>}
      className="w-full"
    >
      <div className="space-y-4 text-sm">
        <p className="text-text-secondary leading-relaxed">
          Quy trình đặt lại mật khẩu sẽ được tích hợp cùng hệ thống xác thực ở giai đoạn sau.
        </p>
        <div className="flex justify-end">
          <Button asChild variant="outline" size="sm">
            <Link to={ROUTE_PATHS.LOGIN}>Quay lại đăng nhập</Link>
          </Button>
        </div>
      </div>
    </CardContainer>
  );
}

export default ForgotPasswordPage;
