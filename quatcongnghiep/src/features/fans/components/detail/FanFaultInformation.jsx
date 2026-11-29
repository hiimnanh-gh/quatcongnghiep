import { AlertOctagon } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { CardContainer } from '@/components/data-display/CardContainer';
import { EmptyState } from '@/components/feedback/EmptyState';
import { formatDateTime } from '@/utils/formatDateTime';

/**
 * Fault and abnormal event summary for a fan device.
 */
export function FanFaultInformation({ telemetry, history = [] }) {
  const faultRecords = history.filter((item) => item.actualOperatingState === 'fault');

  return (
    <CardContainer
      title="Thông tin sự cố & Bảo vệ động cơ"
      description="Lỗi đang hoạt động và các lần ngắt bảo vệ gần đây"
      icon={<AlertOctagon className="h-4 w-4" />}
    >
      <div className="space-y-4">
        {telemetry?.faultCode ? (
          <div className="border-[var(--status-fault-border)] bg-[var(--status-fault-bg)] text-[var(--status-fault-fg)] rounded-[var(--radius-md)] border p-3 text-sm">
            <p className="font-semibold">Đang có lỗi hoạt động: {telemetry.faultCode}</p>
            <p className="mt-1 text-xs">
              Bộ điều khiển đã khóa lệnh điều khiển từ xa cho đến khi lỗi được khắc phục tại hiện
              trường.
            </p>
          </div>
        ) : (
          <p className="text-text-secondary text-sm">
            Hiện tại không ghi nhận mã lỗi đang hoạt động.
          </p>
        )}

        {faultRecords.length === 0 ? (
          <EmptyState
            title="Chưa có lịch sử lỗi trong khoảng thời gian này"
            description="Không phát hiện bản ghi sự cố nào trong chuỗi telemetry lịch sử."
          />
        ) : (
          <ul className="divide-border-default divide-y">
            {faultRecords.slice(0, 8).map((rec, idx) => (
              <li
                key={`${rec.timestamp}-${idx}`}
                className="flex items-center justify-between py-2 text-xs"
              >
                <StatusBadge status="fault" size="sm" />
                <span className="font-mono-tech text-text-muted">
                  {formatDateTime(rec.timestamp)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </CardContainer>
  );
}
