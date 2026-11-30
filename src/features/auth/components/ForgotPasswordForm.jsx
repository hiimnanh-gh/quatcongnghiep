import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { envConfig } from '@/config/envConfig';
import { forgotPasswordSchema } from '@/features/auth/schemas/forgotPassword.schema';
import { authService } from '@/features/auth/services/authService';

export function ForgotPasswordForm() {
  const recoveryMutation = useMutation({
    mutationFn: (payload) => authService.requestPasswordRecovery(payload),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-page-title text-text-primary">Quên mật khẩu</h1>
          <p className="text-text-secondary mt-1 text-sm">
            Nhập email tài khoản để gửi yêu cầu khôi phục quyền truy cập.
          </p>
        </div>
        {envConfig.VITE_USE_MOCK_DATA && <Badge variant="warning">Mô phỏng</Badge>}
      </div>

      {recoveryMutation.error && (
        <div
          role="alert"
          className="border-[var(--status-fault-border)] bg-[var(--status-fault-bg)] text-[var(--status-fault-fg)] rounded-[var(--radius-md)] border px-3.5 py-2.5 text-sm"
        >
          {recoveryMutation.error.message}
        </div>
      )}

      {recoveryMutation.data && (
        <div
          role="status"
          className="border-[var(--status-starting-border)] bg-[var(--status-starting-bg)] text-[var(--status-starting-fg)] rounded-[var(--radius-md)] border px-3.5 py-2.5 text-sm"
        >
          {recoveryMutation.data.message ||
            'Nếu email hợp lệ, hệ thống đã tiếp nhận yêu cầu khôi phục mật khẩu.'}
        </div>
      )}

      <form
        onSubmit={handleSubmit((vals) => recoveryMutation.mutate(vals))}
        className="space-y-4"
        noValidate
      >
        <div className="space-y-1.5">
          <Label htmlFor="recovery-email" required>
            Địa chỉ email
          </Label>
          <Input
            id="recovery-email"
            type="email"
            placeholder="name@agrivent.local"
            aria-invalid={Boolean(errors.email) || undefined}
            disabled={recoveryMutation.isPending}
            {...register('email')}
          />
          {errors.email && (
            <p className="text-[var(--status-fault-fg)] text-xs">{errors.email.message}</p>
          )}
        </div>

        <Button type="submit" isLoading={recoveryMutation.isPending} className="w-full">
          Gửi yêu cầu khôi phục
        </Button>
      </form>

      <div className="text-center">
        <Link
          to={ROUTE_PATHS.LOGIN}
          className="text-brand-primary text-xs font-medium hover:underline"
        >
          Quay lại trang đăng nhập
        </Link>
      </div>
    </div>
  );
}
