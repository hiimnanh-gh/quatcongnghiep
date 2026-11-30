import { useEffect, useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { GROWTH_STAGE, LIVESTOCK_TYPE } from '@/constants/livestockType';
import { createBarnFormSchema } from '@/features/barns/schemas/barnForm.schema';

const LIVESTOCK_OPTIONS = [
  { value: LIVESTOCK_TYPE.SWINE, label: 'Lợn' },
  { value: LIVESTOCK_TYPE.POULTRY, label: 'Gia cầm' },
  { value: LIVESTOCK_TYPE.DAIRY_CATTLE, label: 'Bò sữa' },
];

const GROWTH_STAGE_OPTIONS = [
  { value: GROWTH_STAGE.NURSERY, label: 'Cai sữa' },
  { value: GROWTH_STAGE.GROWER, label: 'Thịt (choai)' },
  { value: GROWTH_STAGE.FINISHER, label: 'Vỗ béo' },
  { value: GROWTH_STAGE.BREEDER, label: 'Sinh sản' },
  { value: GROWTH_STAGE.BROILER, label: 'Gà thịt' },
  { value: GROWTH_STAGE.LAYER, label: 'Gà đẻ' },
  { value: GROWTH_STAGE.LACTATING, label: 'Đang cho sữa' },
];

/**
 * Metadata form for creating or editing a barn using React Hook Form + Zod.
 */
export function BarnForm({
  initialValues,
  existingBarns = [],
  editingBarnId = '',
  gateways = [],
  isSubmitting = false,
  submitError = '',
  submitLabel = 'Lưu thông tin',
  onDirtyChange,
  onCancel,
  onSubmit,
}) {
  const schema = useMemo(
    () => createBarnFormSchema(existingBarns, editingBarnId),
    [existingBarns, editingBarnId]
  );

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initialValues?.name || '',
      code: initialValues?.code || '',
      livestockType: initialValues?.livestockType || LIVESTOCK_TYPE.SWINE,
      animalCount: initialValues?.animalCount ?? 0,
      growthStage: initialValues?.growthStage || GROWTH_STAGE.GROWER,
      area: initialValues?.area ?? 500,
      gatewayId: initialValues?.gatewayId || gateways[0]?.id || 'GW-01',
    },
  });

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {submitError && (
        <div
          role="alert"
          className="border-[var(--status-fault-border)] bg-[var(--status-fault-bg)] text-[var(--status-fault-fg)] rounded-[var(--radius-md)] border px-3 py-2 text-sm"
        >
          {submitError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="barn-name">Tên chuồng nuôi</Label>
          <Input
            id="barn-name"
            placeholder="Ví dụ: Chuồng D"
            error={Boolean(errors.name)}
            disabled={isSubmitting}
            {...register('name')}
          />
          {errors.name && (
            <p className="text-[var(--status-fault-fg)] text-xs">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="barn-code">Mã chuồng</Label>
          <Input
            id="barn-code"
            placeholder="Ví dụ: CH-D01"
            error={Boolean(errors.code)}
            disabled={isSubmitting}
            className="font-mono-tech"
            {...register('code')}
          />
          {errors.code && (
            <p className="text-[var(--status-fault-fg)] text-xs">{errors.code.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="barn-livestock">Loại vật nuôi</Label>
          <Controller
            name="livestockType"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange} disabled={isSubmitting}>
                <SelectTrigger id="barn-livestock" aria-label="Loại vật nuôi">
                  <SelectValue placeholder="Chọn loại vật nuôi" />
                </SelectTrigger>
                <SelectContent>
                  {LIVESTOCK_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.livestockType && (
            <p className="text-[var(--status-fault-fg)] text-xs">{errors.livestockType.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="barn-stage">Giai đoạn nuôi</Label>
          <Controller
            name="growthStage"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange} disabled={isSubmitting}>
                <SelectTrigger id="barn-stage" aria-label="Giai đoạn nuôi">
                  <SelectValue placeholder="Chọn giai đoạn nuôi" />
                </SelectTrigger>
                <SelectContent>
                  {GROWTH_STAGE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.growthStage && (
            <p className="text-[var(--status-fault-fg)] text-xs">{errors.growthStage.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="barn-animals">Số lượng vật nuôi (con)</Label>
          <Input
            id="barn-animals"
            type="number"
            min="0"
            step="1"
            error={Boolean(errors.animalCount)}
            disabled={isSubmitting}
            className="font-mono-tech"
            {...register('animalCount')}
          />
          {errors.animalCount && (
            <p className="text-[var(--status-fault-fg)] text-xs">{errors.animalCount.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="barn-area">Diện tích (m²)</Label>
          <Input
            id="barn-area"
            type="number"
            min="1"
            step="any"
            error={Boolean(errors.area)}
            disabled={isSubmitting}
            className="font-mono-tech"
            {...register('area')}
          />
          {errors.area && (
            <p className="text-[var(--status-fault-fg)] text-xs">{errors.area.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="barn-gateway">Bộ điều khiển trung tâm (Gateway)</Label>
        <Controller
          name="gatewayId"
          control={control}
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange} disabled={isSubmitting}>
              <SelectTrigger id="barn-gateway" aria-label="Bộ điều khiển trung tâm">
                <SelectValue placeholder="Chọn gateway" />
              </SelectTrigger>
              <SelectContent>
                {gateways.map((gw) => (
                  <SelectItem key={gw.id} value={gw.id}>
                    {gw.name} ({gw.id})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.gatewayId && (
          <p className="text-[var(--status-fault-fg)] text-xs">{errors.gatewayId.message}</p>
        )}
      </div>

      <div className="flex flex-wrap justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Hủy
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
