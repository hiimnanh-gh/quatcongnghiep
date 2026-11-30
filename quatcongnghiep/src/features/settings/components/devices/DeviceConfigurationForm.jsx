import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, Lock, RotateCcw, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { deviceConfigurationSchema } from '@/features/settings/utils/settingsSchemas';

const SELECT_CLASS =
  'h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]';

export function DeviceConfigurationForm({
  fan,
  barns = [],
  isSubmitting = false,
  onSubmit,
  onDirtyChange,
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(deviceConfigurationSchema),
    defaultValues: {
      name: fan?.name || '',
      code: fan?.code || '',
      barnId: fan?.barnId || '',
      manufacturer: fan?.manufacturer || '',
      model: fan?.model || '',
      ratedPower: fan?.ratedPower || 1.5,
      ratedVoltage: fan?.ratedVoltage || 380,
      location: fan?.location || '',
      description: fan?.description || '',
    },
  });

  useEffect(() => {
    if (!fan) return;
    reset({
      name: fan.name || '',
      code: fan.code || '',
      barnId: fan.barnId || '',
      manufacturer: fan.manufacturer || '',
      model: fan.model || '',
      ratedPower: fan.ratedPower || 1.5,
      ratedVoltage: fan.ratedVoltage || 380,
      location: fan.location || '',
      description: fan.description || '',
    });
  }, [fan, reset]);

  useEffect(() => {
    onDirtyChange?.(isDirty);
    return () => onDirtyChange?.(false);
  }, [isDirty, onDirtyChange]);

  if (!fan) return null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-default)] pb-3">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">{fan.name}</h3>
          <p className="font-mono text-xs text-[var(--text-muted)]">
            ID: {fan.id} • Mã: {fan.code}
          </p>
        </div>
        {isDirty ? (
          <Badge variant="warning" className="gap-1">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            Có thay đổi chưa lưu
          </Badge>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="dev-name">Tên thiết bị</Label>
          <Input id="dev-name" {...register('name')} />
          {errors.name ? (
            <p className="text-xs text-[var(--status-danger)]">{errors.name.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="dev-code">Mã thiết bị</Label>
          <Input id="dev-code" className="font-mono" {...register('code')} />
          {errors.code ? (
            <p className="text-xs text-[var(--status-danger)]">{errors.code.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="dev-barn">Chuồng gán thiết bị</Label>
          <select id="dev-barn" className={SELECT_CLASS} {...register('barnId')}>
            {barns.map((barn) => (
              <option key={barn.id} value={barn.id}>
                {barn.name} ({barn.code})
              </option>
            ))}
          </select>
          {errors.barnId ? (
            <p className="text-xs text-[var(--status-danger)]">{errors.barnId.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="dev-location">Vị trí lắp đặt</Label>
          <Input id="dev-location" placeholder="Ví dụ: Đầu hồi phía Bắc" {...register('location')} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="dev-manufacturer">Nhà sản xuất</Label>
          <Input id="dev-manufacturer" {...register('manufacturer')} />
          {errors.manufacturer ? (
            <p className="text-xs text-[var(--status-danger)]">{errors.manufacturer.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="dev-model">Model</Label>
          <Input id="dev-model" {...register('model')} />
          {errors.model ? (
            <p className="text-xs text-[var(--status-danger)]">{errors.model.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="dev-power">Công suất định mức (kW)</Label>
          <Input id="dev-power" type="number" step="0.1" className="font-mono" {...register('ratedPower')} />
          {errors.ratedPower ? (
            <p className="text-xs text-[var(--status-danger)]">{errors.ratedPower.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="dev-voltage">Điện áp định mức (V)</Label>
          <Input id="dev-voltage" type="number" className="font-mono" {...register('ratedVoltage')} />
          {errors.ratedVoltage ? (
            <p className="text-xs text-[var(--status-danger)]">{errors.ratedVoltage.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="dev-description">Ghi chú kỹ thuật</Label>
          <Textarea id="dev-description" rows={2} {...register('description')} />
        </div>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-muted)] p-4">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          Thông số khả năng & Khóa liên động an toàn (Chỉ đọc)
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
          <div>
            <span className="text-[var(--text-muted)]">Tốc độ tối thiểu</span>
            <p className="font-mono font-semibold text-[var(--text-primary)]">
              {fan.capabilities?.minimumAllowedSpeed ?? 0}%
            </p>
          </div>
          <div>
            <span className="text-[var(--text-muted)]">Tốc độ tối đa</span>
            <p className="font-mono font-semibold text-[var(--text-primary)]">
              {fan.capabilities?.maximumAllowedSpeed ?? 100}%
            </p>
          </div>
          <div>
            <span className="text-[var(--text-muted)]">Điều khiển tốc độ</span>
            <p className="font-medium text-[var(--text-primary)]">
              {fan.capabilities?.supportsSpeedControl ? 'Hỗ trợ' : 'Cố định'}
            </p>
          </div>
          <div>
            <span className="text-[var(--text-muted)]">Đo công suất</span>
            <p className="font-medium text-[var(--text-primary)]">
              {fan.capabilities?.supportsPowerMeasurement ? 'Hỗ trợ' : 'Không'}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border-default)] pt-4">
        <Button
          type="button"
          variant="outline"
          disabled={!isDirty || isSubmitting}
          onClick={() => reset()}
        >
          <RotateCcw className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Hoàn tác
        </Button>
        <Button type="submit" disabled={!isDirty} isLoading={isSubmitting}>
          <Save className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Lưu cấu hình thiết bị
        </Button>
      </div>
    </form>
  );
}
