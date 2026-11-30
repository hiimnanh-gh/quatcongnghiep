import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, RotateCcw, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  DASHBOARD_RANGE_OPTIONS,
  DATE_FORMAT_OPTIONS,
  TIMEZONE_OPTIONS,
} from '@/features/settings/constants/settingsSections';
import { useSettings } from '@/features/settings/hooks/useSettings';
import { useUpdateSettings } from '@/features/settings/hooks/useUpdateSettings';
import { generalSettingsSchema } from '@/features/settings/utils/settingsSchemas';

const SELECT_CLASS =
  'h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]';

export function GeneralSettings({ onDirtyChange }) {
  const { data: settings, isLoading } = useSettings();
  const updateSettings = useUpdateSettings();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(generalSettingsSchema),
    defaultValues: {
      farmName: '',
      timezone: 'Asia/Ho_Chi_Minh',
      language: 'vi',
      dateFormat: 'dd/MM/yyyy',
      defaultDashboardRange: '24h',
    },
  });

  useEffect(() => {
    if (!settings) return;
    reset({
      farmName: settings.farmName || '',
      timezone: settings.timezone || 'Asia/Ho_Chi_Minh',
      language: 'vi',
      dateFormat: settings.dateFormat || 'dd/MM/yyyy',
      defaultDashboardRange: settings.defaultDashboardRange || '24h',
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
          farmName: saved.farmName || values.farmName,
          timezone: saved.timezone || values.timezone,
          language: 'vi',
          dateFormat: saved.dateFormat || values.dateFormat,
          defaultDashboardRange: saved.defaultDashboardRange || values.defaultDashboardRange,
        });
      },
    });
  };

  if (isLoading && !settings) {
    return (
      <CardContainer title="Cài đặt chung" description="Đang tải cấu hình hệ thống...">
        <div className="h-40 animate-pulse rounded-[var(--radius-md)] bg-[var(--bg-muted)]" />
      </CardContainer>
    );
  }

  return (
    <CardContainer
      title="Cài đặt chung"
      description="Thiết lập tên hiển thị trang trại, múi giờ, định dạng thời gian và khung thời gian mặc định."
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="general-farm-name">Tên trang trại hiển thị</Label>
            <Input
              id="general-farm-name"
              placeholder="Ví dụ: Trang trại AgriVent Demo"
              {...register('farmName')}
            />
            {errors.farmName ? (
              <p className="text-xs text-[var(--status-danger)]">{errors.farmName.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="general-timezone">Múi giờ hệ thống</Label>
            <select id="general-timezone" className={SELECT_CLASS} {...register('timezone')}>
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

          <div className="space-y-1.5">
            <Label htmlFor="general-language">Ngôn ngữ giao diện</Label>
            <Input
              id="general-language"
              value="Tiếng Việt (vi-VN)"
              disabled
              readOnly
              aria-describedby="general-language-note"
            />
            <input type="hidden" {...register('language')} value="vi" />
            <p id="general-language-note" className="text-xs text-[var(--text-muted)]">
              Phiên bản hiện tại chỉ hỗ trợ Tiếng Việt cho toàn bộ giao diện người dùng.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="general-date-format">Định dạng ngày hiển thị</Label>
            <select id="general-date-format" className={SELECT_CLASS} {...register('dateFormat')}>
              {DATE_FORMAT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="general-dashboard-range">Khung thời gian mặc định trên Bảng điều khiển</Label>
            <select
              id="general-dashboard-range"
              className={SELECT_CLASS}
              {...register('defaultDashboardRange')}
            >
              {DASHBOARD_RANGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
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
            Lưu cài đặt chung
          </Button>
        </div>
      </form>
    </CardContainer>
  );
}
