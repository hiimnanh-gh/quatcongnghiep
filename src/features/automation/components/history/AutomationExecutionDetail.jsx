import { DescriptionList } from '@/components/data-display/DescriptionList';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatDateTime } from '@/utils/formatDateTime';

const STATUS_LABELS = Object.freeze({
  simulated_executed: 'Đã thực thi (Mô phỏng)',
  blocked: 'Bị chặn an toàn',
  failed: 'Thất bại',
  skipped: 'Bỏ qua',
});

/**
 * Detail modal for a simulated automation execution record.
 */
export function AutomationExecutionDetail({ execution, open, onOpenChange }) {
  const items = execution
    ? [
        { label: 'Mã thực thi', value: execution.id, technical: true },
        { label: 'Mã quy tắc', value: execution.ruleId, technical: true },
        { label: 'Tên quy tắc', value: execution.ruleName },
        { label: 'Chuồng nuôi', value: execution.barnId, technical: true },
        { label: 'Điều kiện kích hoạt', value: execution.triggerSummary },
        { label: 'Hành động đề xuất', value: execution.proposedAction },
        { label: 'Thời gian', value: formatDateTime(execution.executedAt), technical: true },
        { label: 'Trạng thái', value: STATUS_LABELS[execution.status] || execution.status },
        ...(execution.blockReason ? [{ label: 'Lý do chặn / bỏ qua', value: execution.blockReason }] : []),
        ...(execution.commandId ? [{ label: 'Mã lệnh liên quan', value: execution.commandId, technical: true }] : []),
      ]
    : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Chi tiết thực thi tự động hóa (Mô phỏng)</DialogTitle>
          <DialogDescription>
            Bản ghi lịch sử mô phỏng, tách biệt với kết quả kiểm thử dry-run.
          </DialogDescription>
        </DialogHeader>
        {execution && <DescriptionList items={items} />}
      </DialogContent>
    </Dialog>
  );
}
