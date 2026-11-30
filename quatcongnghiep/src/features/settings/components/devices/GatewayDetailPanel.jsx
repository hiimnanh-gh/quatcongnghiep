import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, Cpu, Lock, RotateCcw, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { gatewayMetadataSchema } from '@/features/settings/utils/settingsSchemas';
import { formatDateTime } from '@/utils/formatDateTime';

const SELECT_CLASS =
  'h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]';

function mapConnectionStatus(status) {
  if (status === CONNECTION_STATUS.ONLINE) return 'connected';
  if (status === CONNECTION_STATUS.OFFLINE) return 'disconnected';
  return 'unknown';
}

export function GatewayDetailPanel({
  gateway,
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
    resolver: zodResolver(gatewayMetadataSchema),
    defaultValues: {
      name: gateway?.name || '',
      barnId: gateway?.barnId || '',
      description: gateway?.description || '',
    },
  });

  useEffect(() => {
    if (!gateway) return;
    reset({
      name: gateway.name || '',
      barnId: gateway.barnId || '',
      description: gateway.description || '',
    });
  }, [gateway, reset]);

  useEffect(() => {
    onDirtyChange?.(isDirty);
    return () => onDirtyChange?.(false);
  }, [isDirty, onDirtyChange]);

  if (!gateway) return null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-default)] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <h3 className="text-base font-semibold text-[var(--text-primary)]">{gateway.name}</h3>
          </div>
          <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
            {gateway.id} • {gateway.protocol} • Firmware {gateway.firmwareVersion}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ConnectionIndicator
            status={mapConnectionStatus(gateway.connectionStatus)}
            lastSeen={gateway.lastHeartbeat}
          />
          {isDirty ? (
            <Badge variant="warning" className="gap-1">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              Chưa lưu
            </Badge>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-muted)] p-3 text-xs sm:grid-cols-3">
        <div>
          <span className="text-[var(--text-muted)]">Nhịp tim cuối</span>
          <p className="mt-0.5 font-mono font-medium text-[var(--text-primary)]">
            {formatDateTime(gateway.lastHeartbeat)}
          </p>
        </div>
        <div>
          <span className="text-[var(--text-muted)]">Giao thức</span>
          <p className="mt-0.5 font-mono font-medium text-[var(--text-primary)]">
            {gateway.protocol}
          </p>
        </div>
        <div>
          <span className="text-[var(--text-muted)]">Phiên bản Firmware</span>
          <p className="mt-0.5 font-mono font-medium text-[var(--text-primary)]">
            {gateway.firmwareVersion}
          </p>
        </div>
      </div>

      {Array.isArray(gateway.deviceIds) && gateway.deviceIds.length > 0 ? (
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            Thiết bị đã đăng ký ({gateway.deviceIds.length})
          </span>
          <div className="flex flex-wrap gap-1.5">
            {gateway.deviceIds.map((deviceId) => (
              <Badge key={deviceId} variant="outline" className="font-mono text-xs">
                {deviceId}
              </Badge>
            ))}
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="gw-name">Tên hiển thị Gateway</Label>
          <Input id="gw-name" {...register('name')} />
          {errors.name ? (
            <p className="text-xs text-[var(--status-danger)]">{errors.name.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="gw-barn">Chuồng trực thuộc</Label>
          <select id="gw-barn" className={SELECT_CLASS} {...register('barnId')}>
            <option value="">Chưa gán chuồng</option>
            {barns.map((barn) => (
              <option key={barn.id} value={barn.id}>
                {barn.name} ({barn.code})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="gw-description">Mô tả kết nối</Label>
          <Textarea id="gw-description" rows={2} {...register('description')} />
        </div>

        <div className="flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-muted)] p-3 text-xs text-[var(--text-muted)]">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Không hỗ trợ nạp firmware từ xa hoặc hiển thị khóa bảo mật/mật khẩu kết nối trong chế độ mô phỏng.
          </span>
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
            Lưu thông tin Gateway
          </Button>
        </div>
      </form>
    </div>
  );
}
