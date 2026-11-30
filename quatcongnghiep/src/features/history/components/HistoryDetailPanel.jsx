import { DescriptionList } from '@/components/data-display/DescriptionList';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatDateTime } from '@/utils/formatDateTime';

/**
 * Read-only detail modal for any command, audit log, or automation execution event.
 */
export function HistoryDetailPanel({ event, open, onOpenChange }) {
  const items = event
    ? [
        { label: 'Mã sự kiện', value: event.id, technical: true },
        { label: 'Phân loại', value: event.eventTypeLabel },
        ...(event.barnName || event.barnId
          ? [{ label: 'Chuồng nuôi', value: event.barnName || event.barnId }]
          : []),
        ...(event.targetId
          ? [{ label: 'Thiết bị / Đối tượng', value: event.targetId, technical: true }]
          : []),
        { label: 'Tác nhân', value: event.actorName || 'Hệ thống' },
        { label: 'Trạng thái', value: event.statusLabel },
        { label: 'Mô tả', value: event.summary },
        ...(event.beforeValue
          ? [{ label: 'Giá trị trước', value: event.beforeValue, technical: true }]
          : []),
        ...(event.afterValue
          ? [{ label: 'Giá trị sau', value: event.afterValue, technical: true }]
          : []),
        ...(event.errorMessage
          ? [{ label: 'Lý do lỗi / từ chối', value: event.errorMessage }]
          : []),
        { label: 'Thời gian', value: formatDateTime(event.timestamp), technical: true },
      ]
    : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Chi tiết sự kiện vận hành</DialogTitle>
          <DialogDescription>
            Thông tin nhật ký chỉ đọc (bao gồm nhãn mô phỏng khi chạy chế độ mô phỏng).
          </DialogDescription>
        </DialogHeader>
        {event && <DescriptionList items={items} />}
      </DialogContent>
    </Dialog>
  );
}

