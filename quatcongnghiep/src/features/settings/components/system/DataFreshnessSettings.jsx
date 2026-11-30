import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, RotateCcw, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSettings } from '@/features/settings/hooks/useSettings';
import { useUpdateSettings } from '@/features/settings/hooks/useUpdateSettings';
import { dataFreshnessSchema } from '@/features/settings/utils/settingsSchemas';

export function DataFreshnessSettings({ onDirtyChange }) {
  const { data: settings, isLoading } = useSettings();
  const updateSettings = useUpdateSettings();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(dataFreshnessSchema),
    defaultValues: {
      telemetryRefreshSeconds: 10,
      staleThresholdSeconds: 120,
      simulatedLatencyMs: 40,
    },
  });

  useEffect(() => {
    if (!settings) return;
    reset({
      telemetryRefreshSeconds: settings.telemetryRefreshSeconds ?? 10,
      staleThresholdSeconds: settings.staleThresholdSeconds ?? 120,
      simulatedLatencyMs: settings.simulatedLatencyMs ?? 40,
    });
  }, [settings, reset]);

  useEffect(() => {
    onDirtyChange?.(isDirty);
    return () => onDirtyChange?.(false);
  }, [isDirty, onDirtyChange]);

  const onSubmit = (values) => {
    updateSettings.mutate(values, {
      onSuccess: (saved) => {
        reset({
          telemetryRefreshSeconds: saved.telemetryRefreshSeconds,
          staleThresholdSeconds: saved.staleThresholdSeconds,
          simulatedLatencyMs: saved.simulatedLatencyMs ?? values.simulatedLatencyMs,
        });
      },
    });
  };

  if (isLoading && !settings) {
    return (
      <CardContainer title="Tần suất & Độ tươi dữ liệu" description="Đang tải...">
        <div className="h-32 animate-pulse rounded-[var(--radius-md)] bg-[var(--bg-muted)]" />
      </CardContainer>
    );
  }

  return (
    <CardContainer
      title="Tần suất làm mới & Độ tươi dữ liệu"
      description="Kiểm soát chu kỳ polling telemetry, ngưỡng cảnh báo dữ liệu cũ và độ trễ phản hồi mô phỏng."
      actions={
        isDirty ? (
          <Badge variant="warning" className="gap-1">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            Có thay đổi chưa lưu
          </Badge>
        ) : null
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="sys-refresh-sec">Chu kỳ làm mới telemetry (giây)</Label>
            <Input
              id="sys-refresh-sec"
              type="number"
              className="font-mono"
              {...register('telemetryRefreshSeconds')}
            />
            {errors.telemetryRefreshSeconds ? (
              <p className="text-xs text-[var(--status-danger)]">
                {errors.telemetryRefreshSeconds.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sys-stale-sec">Ngưỡng đánh dấu dữ liệu cũ (giây)</Label>
            <Input
              id="sys-stale-sec"
              type="number"
              className="font-mono"
              {...register('staleThresholdSeconds')}
            />
            {errors.staleThresholdSeconds ? (
              <p className="text-xs text-[var(--status-danger)]">
                {errors.staleThresholdSeconds.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sys-latency-ms">Độ trễ API mô phỏng (ms)</Label>
            <Input
              id="sys-latency-ms"
              type="number"
              className="font-mono"
              {...register('simulatedLatencyMs')}
            />
            {errors.simulatedLatencyMs ? (
              <p className="text-xs text-[var(--status-danger)]">
                {errors.simulatedLatencyMs.message}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border-default)] pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={!isDirty || updateSettings.isPending}
            onClick={() => reset()}
          >
            <RotateCcw className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Hoàn tác
          </Button>
          <Button type="submit" disabled={!isDirty} isLoading={updateSettings.isPending}>
            <Save className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Lưu cấu hình làm mới
          </Button>
        </div>
      </form>
    </CardContainer>
  );
}
