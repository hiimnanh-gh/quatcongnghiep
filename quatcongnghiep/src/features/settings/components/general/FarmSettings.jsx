import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, Building2, RotateCcw, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { TIMEZONE_OPTIONS } from '@/features/settings/constants/settingsSections';
import { useFarms, useUpdateFarm } from '@/features/settings/hooks/useDeviceConfiguration';
import { farmSettingsSchema } from '@/features/settings/utils/settingsSchemas';

const SELECT_CLASS =
  'h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]';

export function FarmSettings({ onDirtyChange }) {
  const { data: farms = [], isLoading } = useFarms();
  const updateFarm = useUpdateFarm();
  const activeFarm = farms[0] || null;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(farmSettingsSchema),
    defaultValues: {
      name: '',
      address: '',
      timezone: 'Asia/Ho_Chi_Minh',
      description: '',
    },
  });

  useEffect(() => {
    if (!activeFarm) return;
    reset({
      name: activeFarm.name || '',
      address: activeFarm.address || '',
      timezone: activeFarm.timezone || 'Asia/Ho_Chi_Minh',
      description: activeFarm.description || '',
    });
  }, [activeFarm, reset]);

  useEffect(() => {
    onDirtyChange?.(isDirty);
    return () => onDirtyChange?.(false);
  }, [isDirty, onDirtyChange]);

  const onSubmit = (values) => {
    if (!activeFarm) return;
    updateFarm.mutate(
      { farmId: activeFarm.id, updates: values },
      {
        onSuccess: (updated) => {
          reset({
            name: updated.name,
            address: updated.address,
            timezone: updated.timezone,
            description: updated.description || '',
          });
        },
      }
    );
  };

  if (isLoading && !activeFarm) {
    return (
      <CardContainer title="Hồ sơ trang trại" description="Đang tải thông tin trang trại...">
        <div className="h-40 animate-pulse rounded-[var(--radius-md)] bg-[var(--bg-muted)]" />
      </CardContainer>
    );
  }

  return (
    <CardContainer
      title="Hồ sơ trang trại"
      description="Cập nhật tên, địa điểm, múi giờ và mô tả vận hành cho trang trại chăn nuôi."
      actions={
        <div className="flex items-center gap-2">
          {activeFarm ? (
            <Badge variant="outline" className="font-mono">
              <Building2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
              {activeFarm.id}
            </Badge>
          ) : null}
          {isDirty ? (
            <Badge variant="warning" className="gap-1">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              Có thay đổi chưa lưu
            </Badge>
          ) : null}
        </div>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="farm-name">Tên trang trại</Label>
            <Input id="farm-name" {...register('name')} />
            {errors.name ? (
              <p className="text-xs text-[var(--status-danger)]">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="farm-timezone">Múi giờ trang trại</Label>
            <select id="farm-timezone" className={SELECT_CLASS} {...register('timezone')}>
              {TIMEZONE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.timezone ? (
              <p className="text-xs text-[var(--status-danger)]">{errors.timezone.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="farm-address">Địa chỉ</Label>
            <Input id="farm-address" {...register('address')} />
            {errors.address ? (
              <p className="text-xs text-[var(--status-danger)]">{errors.address.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="farm-description">Mô tả trang trại</Label>
            <Textarea
              id="farm-description"
              rows={3}
              placeholder="Mô tả quy mô chuồng trại, đối tượng vật nuôi hoặc ghi chú vận hành..."
              {...register('description')}
            />
            {errors.description ? (
              <p className="text-xs text-[var(--status-danger)]">{errors.description.message}</p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border-default)] pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={!isDirty || updateFarm.isPending}
            onClick={() => reset()}
          >
            <RotateCcw className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Hoàn tác
          </Button>
          <Button type="submit" disabled={!isDirty || !activeFarm} isLoading={updateFarm.isPending}>
            <Save className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Lưu thông tin trang trại
          </Button>
        </div>
      </form>
    </CardContainer>
  );
}
