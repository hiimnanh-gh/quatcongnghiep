import { FlaskConical, ShieldAlert } from 'lucide-react';
import { envConfig } from '@/config/envConfig';

/**
 * Safety and simulation notice for IoT fan control panels.
 */
export function ControlSafetyNotice({ reason = '' }) {
  const isMockMode = envConfig.VITE_USE_MOCK_DATA;

  return (
    <div className="space-y-2">
      {isMockMode && (
        <div className="border-[var(--status-starting-border)] bg-[var(--status-starting-bg)] text-[var(--status-starting-fg)] flex items-start gap-2 rounded-[var(--radius-md)] border px-3 py-2 text-xs">
          <FlaskConical className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Đang ở chế độ điều khiển mô phỏng. Mọi lệnh chỉ cập nhật kho dữ liệu giả lập, không tác
            động phần cứng thật.
          </span>
        </div>
      )}

      {reason && (
        <div
          role="status"
          className="border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)] flex items-start gap-2 rounded-[var(--radius-md)] border px-3 py-2 text-xs"
        >
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{reason}</span>
        </div>
      )}
    </div>
  );
}
