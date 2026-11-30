import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { ThemeToggle } from '@/components/common/theme/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DemoAccountSelector } from '@/features/auth/components/DemoAccountSelector';
import { LoginFooter } from '@/features/auth/components/LoginFooter';
import { PasswordInput } from '@/features/auth/components/PasswordInput';
import { RememberMeField } from '@/features/auth/components/RememberMeField';
import { useLogin } from '@/features/auth/hooks/useLogin';
import { loginSchema } from '@/features/auth/schemas/login.schema';

/**
 * Login form using React Hook Form + Zod validation.
 */
export function LoginForm({ onSuccess }) {
  const loginMutation = useLogin({ onSuccess });

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: '',
      password: '',
      rememberMe: false,
    },
  });

  const handleDemoSelect = ({ identifier, password }) => {
    setValue('identifier', identifier, { shouldValidate: true });
    setValue('password', password, { shouldValidate: true });
  };

  const onSubmit = (values) => {
    loginMutation.mutate(values);
  };

  return (
    <div className="mx-auto flex w-full max-w-[400px] flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-page-title text-text-primary">Chào mừng trở lại!</h2>
          <p className="text-text-secondary text-sm">
            Đăng nhập để truy cập hệ thống giám sát và điều khiển AgriVent IoT.
          </p>
        </div>
        <ThemeToggle className="shrink-0" />
      </div>

      {loginMutation.error && (
        <div
          role="alert"
          className="border-[var(--status-fault-border)] bg-[var(--status-fault-bg)] text-[var(--status-fault-fg)] rounded-[var(--radius-md)] border px-3.5 py-2.5 text-sm"
        >
          {loginMutation.error.message}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="login-identifier" required>
            Tên đăng nhập hoặc email
          </Label>
          <Input
            id="login-identifier"
            type="text"
            autoComplete="username"
            placeholder="admin.demo@agrivent.local"
            aria-invalid={Boolean(errors.identifier) || undefined}
            disabled={loginMutation.isPending}
            {...register('identifier')}
          />
          {errors.identifier && (
            <p className="text-[var(--status-fault-fg)] text-xs">{errors.identifier.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="login-password" required>
              Mật khẩu
            </Label>
            <Link
              to={ROUTE_PATHS.FORGOT_PASSWORD}
              className="text-brand-primary text-xs font-medium hover:underline"
            >
              Quên mật khẩu?
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            placeholder="Nhập mật khẩu..."
            aria-invalid={Boolean(errors.password) || undefined}
            disabled={loginMutation.isPending}
            {...register('password')}
          />
          {errors.password && (
            <p className="text-[var(--status-fault-fg)] text-xs">{errors.password.message}</p>
          )}
        </div>

        <Controller
          control={control}
          name="rememberMe"
          render={({ field }) => (
            <RememberMeField
              checked={field.value}
              onCheckedChange={field.onChange}
              disabled={loginMutation.isPending}
            />
          )}
        />

        <Button type="submit" isLoading={loginMutation.isPending} className="w-full">
          {loginMutation.isPending ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </Button>
      </form>

      <DemoAccountSelector onSelectAccount={handleDemoSelect} disabled={loginMutation.isPending} />

      <LoginFooter />
    </div>
  );
}
