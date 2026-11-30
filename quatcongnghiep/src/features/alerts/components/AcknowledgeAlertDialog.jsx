import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

/**
 * Explicit confirmation dialog for acknowledging one or more alerts.
 * Clarifies that acknowledgement records operator review and does NOT resolve hardware faults.
 */
export function AcknowledgeAlertDialog({
  open,
  onOpenChange,
  targetLabel = '',
  actorName = '',
  isPending = false,
  onConfirm,
}) {
  const [note, setNote] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onConfirm?.(note);
    setNote('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Xác nhận tiếp nhận cảnh báo</DialogTitle>
          <DialogDescription>
            Ghi nhận người vận hành ({actorName || 'Người vận hành'}) đã kiểm tra{' '}
            <strong>{targetLabel}</strong>. Thao tác này không tự động đóng sự cố, không xóa lỗi
            phần cứng và không thay đổi trạng thái quạt.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="ack-note" className="text-xs">
              Ghi chú tiếp nhận (tùy chọn)
            </Label>
            <Input
              id="ack-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ví dụ: Đã cử kỹ thuật kiểm tra thiết bị..."
              className="h-9 text-xs"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" size="sm" isLoading={isPending}>
              Xác nhận tiếp nhận
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

