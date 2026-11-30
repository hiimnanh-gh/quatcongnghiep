import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Info } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { USER_ROLE, USER_ROLE_VALUES } from '@/constants/userRole';
import { getRoleLabel } from '@/features/auth/utils/permissionUtils';
import { useFarms } from '@/features/settings/hooks/useDeviceConfiguration';
import { userFormSchema } from '@/features/settings/utils/settingsSchemas';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useAuthStore } from '@/stores/authStore';

const SELECT_CLASS =
  'h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]';

const ROLE_ORDER = Object.freeze({
  [USER_ROLE.VIEWER]: 1,
  [USER_ROLE.OPERATOR]: 2,
  [USER_ROLE.ADMIN]: 3,
});

export function UserForm({
  initialUser = null,
  isSelf = false,
  isLastActiveAdmin = false,
  isSubmitting = false,
  submitLabel = 'Lưu tài khoản',
  onSubmit,
  onCancel,
}) {
  const currentUser = useAuthStore((state) => state.user);
  const { data: farms = [] } = useFarms();
  const actorRank = ROLE_ORDER[currentUser?.role] || 3;

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      fullName: initialUser?.fullName || '',
      username: initialUser?.username || '',
      email: initialUser?.email || '',
      role: initialUser?.role || USER_ROLE.VIEWER,
      farmIds: initialUser?.farmIds || ['FARM-001'],
      isActive: initialUser?.isActive ?? true,
    },
  });

  useEffect(() => {
    reset({
      fullName: initialUser?.fullName || '',
      username: initialUser?.username || '',
      email: initialUser?.email || '',
      role: initialUser?.role || USER_ROLE.VIEWER,
      farmIds: initialUser?.farmIds || ['FARM-001'],
      isActive: initialUser?.isActive ?? true,
    });
  }, [initialUser, reset]);

  const allowedRoles = USER_ROLE_VALUES.filter((role) => (ROLE_ORDER[role] || 0) <= actorRank);
  const disableActiveToggle = isSelf || isLastActiveAdmin;
  const disableRoleChange = isLastActiveAdmin;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-muted)] p-3 text-xs text-[var(--text-secondary)]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-info)]" aria-hidden="true" />
        <span>
          Tài khoản demo chỉ lưu hồ sơ phân quyền mô phỏng, không lưu mật khẩu thật hoặc khóa xác thực.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="user-full-name">Họ và tên</Label>
          <Input id="user-full-name" placeholder="Nguyễn Văn A" {...register('fullName')} />
          {errors.fullName ? (
            <p className="text-xs text-[var(--status-danger)]">{errors.fullName.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="user-username">Tên đăng nhập</Label>
          <Input id="user-username" placeholder="operator.barn" {...register('username')} />
          {errors.username ? (
            <p className="text-xs text-[var(--status-danger)]">{errors.username.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="user-email">Email</Label>
          <Input
            id="user-email"
            type="email"
            placeholder="ten.nguoidung@agrivent.local"
            {...register('email')}
          />
          {errors.email ? (
            <p className="text-xs text-[var(--status-danger)]">{errors.email.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="user-role">Vai trò</Label>
          <select
            id="user-role"
            className={SELECT_CLASS}
            disabled={disableRoleChange}
            {...register('role')}
          >
            {allowedRoles.map((role) => (
              <option key={role} value={role}>
                {getRoleLabel(role)} ({role})
              </option>
            ))}
          </select>
          {disableRoleChange ? (
            <p className="text-xs text-[var(--text-muted)]">
              Không thể hạ quyền Quản trị viên đang hoạt động cuối cùng.
            </p>
          ) : null}
          {errors.role ? (
            <p className="text-xs text-[var(--status-danger)]">{errors.role.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label>Trạng thái hoạt động</Label>
          <Controller
            name="isActive"
            control={control}
            render={({ field }) => (
              <div className="flex h-10 items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-default)] px-3">
                <span className="text-sm text-[var(--text-primary)]">
                  {field.value ? 'Đang hoạt động' : 'Đã vô hiệu hóa'}
                </span>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={disableActiveToggle}
                  aria-label="Trạng thái hoạt động của tài khoản"
                />
              </div>
            )}
          />
          {disableActiveToggle ? (
            <p className="text-xs text-[var(--text-muted)]">
              {isSelf
                ? 'Không thể tự vô hiệu hóa tài khoản đang đăng nhập.'
                : 'Không thể vô hiệu hóa Quản trị viên cuối cùng.'}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Trang trại được phân công</Label>
        <Controller
          name="farmIds"
          control={control}
          render={({ field }) => (
            <div className="space-y-2 rounded-[var(--radius-md)] border border-[var(--border-default)] p-3">
              {farms.map((farm) => {
                const checked = field.value.includes(farm.id);
                return (
                  <label key={farm.id} className="flex items-center gap-2.5 text-sm">
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(nextChecked) => {
                        if (nextChecked) {
                          field.onChange([...field.value, farm.id]);
                        } else {
                          field.onChange(field.value.filter((id) => id !== farm.id));
                        }
                      }}
                    />
                    <span className="text-[var(--text-primary)]">{farm.name}</span>
                    <span className="font-mono text-xs text-[var(--text-muted)]">{farm.id}</span>
                  </label>
                );
              })}
            </div>
          )}
        />
        {errors.farmIds ? (
          <p className="text-xs text-[var(--status-danger)]">{errors.farmIds.message}</p>
        ) : null}
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-[var(--border-default)] pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Hủy
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
