import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, Bell, Lock, Mail, MessageSquare, RotateCcw, Save } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useSettings } from '@/features/settings/hooks/useSettings';
import { useUpdateSettings } from '@/features/settings/hooks/useUpdateSettings';
import { notificationSettingsSchema } from '@/features/settings/utils/settingsSchemas';

const NOTIFICATION_TOGGLES = [
  {
    name: 'equipmentNonCritical',
    label: 'Cảnh báo thiết bị mức thông tin / bảo trì',
    description: 'Thông báo khi quạt cần bảo dưỡng định kỳ hoặc có độ trễ phản hồi nhẹ.',
  },
  {
    name: 'environmentalInfo',
    label: 'Thông báo môi trường chuồng trại',
    description: 'Nhắc nhở khi nhiệt độ, độ ẩm hoặc NH3 tiệm cận ngưỡng cảnh báo.',
  },
  {
    name: 'commandResult',
    label: 'Kết quả thực thi lệnh điều khiển',
    description: 'Hiển thị thông báo khi lệnh bật/tắt hoặc đổi tốc độ được xác nhận hoặc thất bại.',
  },
  {
    name: 'automationActivity',
    label: 'Hoạt động quy tắc tự động hóa',
    description: 'Ghi nhận thông báo khi hệ thống tự động chuyển bậc thông gió theo lịch.',
  },
  {
    name: 'inAppEnabled',
    label: 'Thông báo nổi trong ứng dụng (Toast)',
    description: 'Cho phép hiển thị thông báo tức thời trên góc màn hình khi đang thao tác.',
  },
];

export function NotificationSettings({ onDirtyChange }) {
  const { data: settings, isLoading } = useSettings();
  const updateSettings = useUpdateSettings();

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm({
    resolver: zodResolver(notificationSettingsSchema),
    defaultValues: {
      criticalAlertsLocked: true,
      equipmentNonCritical: true,
      environmentalInfo: true,
      commandResult: true,
      automationActivity: true,
      inAppEnabled: true,
    },
  });

  useEffect(() => {
    if (!settings?.notifications) return;
    reset({
      criticalAlertsLocked: true,
      equipmentNonCritical: settings.notifications.equipmentNonCritical ?? true,
      environmentalInfo: settings.notifications.environmentalInfo ?? true,
      commandResult: settings.notifications.commandResult ?? true,
      automationActivity: settings.notifications.automationActivity ?? true,
      inAppEnabled: settings.notifications.inAppEnabled ?? true,
    });
  }, [settings, reset]);

  useEffect(() => {
    onDirtyChange?.(isDirty);
    return () => onDirtyChange?.(false);
  }, [isDirty, onDirtyChange]);

  const onSubmit = (values) => {
    updateSettings.mutate(
      { notifications: { ...values, criticalAlertsLocked: true } },
      {
        onSuccess: (saved) => {
          reset({
            criticalAlertsLocked: true,
            ...saved.notifications,
          });
        },
      }
    );
  };

  if (isLoading && !settings) {
    return (
      <CardContainer title="Cài đặt thông báo" description="Đang tải tùy chọn thông báo...">
        <div className="h-44 animate-pulse rounded-[var(--radius-md)] bg-[var(--bg-muted)]" />
      </CardContainer>
    );
  }

  return (
    <CardContainer
      title="Cài đặt thông báo"
      description="Quản lý loại thông báo vận hành trong ứng dụng. Các cảnh báo khẩn cấp luôn được bật để đảm bảo an toàn đàn vật nuôi."
      actions={
        isDirty ? (
          <Badge variant="warning" className="gap-1">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            Có thay đổi chưa lưu
          </Badge>
        ) : null
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="rounded-[var(--radius-md)] border border-[var(--status-danger)]/30 bg-[var(--status-danger-bg)] p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
                <Lock className="h-4 w-4 text-[var(--status-danger)]" aria-hidden="true" />
                <span>Cảnh báo khẩn cấp & An toàn chuồng nuôi</span>
                <Badge variant="danger">Bắt buộc</Badge>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Mất điện, vượt ngưỡng nhiệt độ/NH3 nguy hiểm hoặc mất kết nối gateway không thể tắt.
              </p>
            </div>
            <Switch checked disabled aria-label="Cảnh báo khẩn cấp luôn bật" />
          </div>
        </div>

        <div className="divide-y divide-[var(--border-default)] rounded-[var(--radius-md)] border border-[var(--border-default)]">
          {NOTIFICATION_TOGGLES.map((item) => (
            <div key={item.name} className="flex items-center justify-between gap-4 p-4">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
                  <Bell className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
                  <span>{item.label}</span>
                </div>
                <p className="text-xs text-[var(--text-muted)]">{item.description}</p>
              </div>
              <Controller
                name={item.name}
                control={control}
                render={({ field }) => (
                  <Switch
                    checked={Boolean(field.value)}
                    onCheckedChange={field.onChange}
                    aria-label={item.label}
                  />
                )}
              />
            </div>
          ))}
        </div>

        <div className="space-y-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-muted)] p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
            Kênh thông báo ngoài ứng dụng
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-3">
              <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Thông báo qua Email</span>
              </div>
              <Badge variant="outline">Chưa khả dụng (cần backend)</Badge>
            </div>
            <div className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-3">
              <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span>Thông báo qua SMS</span>
              </div>
              <Badge variant="outline">Chưa khả dụng (cần backend)</Badge>
            </div>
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
            Lưu tùy chọn thông báo
          </Button>
        </div>
      </form>
    </CardContainer>
  );
}
