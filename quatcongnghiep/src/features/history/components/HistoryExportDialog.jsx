import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { envConfig } from '@/config/envConfig';
import { buildHistoryCsvContent } from '@/features/history/utils/historyFormatters';
import { useToast } from '@/hooks/useToast';

/**
 * Authorized CSV export dialog for HistoryPage reusing sanitizeCsvCell.
 */
export function HistoryExportDialog({
  open,
  onOpenChange,
  events = [],
  dateRange = {},
}) {
  const { success } = useToast();

  const handleDownload = () => {
    const csv = buildHistoryCsvContent({
      events,
      dateRange,
      isSimulatedMode: envConfig.VITE_USE_MOCK_DATA,
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'agrivent-operation-history.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    success('Đã xuất báo cáo lịch sử vận hành CSV (UTF-8).');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Xuất lịch sử vận hành (CSV)</DialogTitle>
          <DialogDescription>
            Xuất {events.length} bản ghi theo bộ lọc hiện tại (mã hóa UTF-8, loại bỏ thông tin
            nhạy cảm và chống chèn công thức bảng tính).
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleDownload}
            leadingIcon={<Download className="h-4 w-4" />}
          >
            Tải xuống CSV
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

