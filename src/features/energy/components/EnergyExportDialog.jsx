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
import { buildEnergyCsvContent } from '@/features/energy/utils/energyExport';
import { useToast } from '@/hooks/useToast';

/**
 * Authorized UTF-8 CSV export dialog preventing formula injection.
 */
export function EnergyExportDialog({
  open,
  onOpenChange,
  deviceItems = [],
  farm,
  barnId,
  timeRange,
  tariff,
}) {
  const { success } = useToast();

  const handleDownload = () => {
    const csv = buildEnergyCsvContent({
      deviceItems,
      farm,
      barnId: barnId || 'Tất cả chuồng',
      timeRange,
      tariff,
      isSimulatedMode: envConfig.VITE_USE_MOCK_DATA,
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `agrivent-energy-${barnId || 'all'}-${timeRange}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    success('Đã xuất báo cáo điện năng CSV (UTF-8).');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Xuất báo cáo điện năng (CSV)</DialogTitle>
          <DialogDescription>
            Tệp CSV mã hóa UTF-8 (tương thích tiếng Việt), bao gồm {deviceItems.length} thiết bị
            theo bộ lọc hiện tại. Giá trị không khả dụng được ghi là N/A (không thay bằng 0).
          </DialogDescription>
        </DialogHeader>

        <div className="border-border-default bg-bg-muted/20 space-y-1 rounded-[var(--radius-md)] border p-3 text-xs">
          <p>
            Trang trại: <strong>{farm?.name || 'AgriVent Demo'}</strong>
          </p>
          <p>
            Phạm vi chuồng: <strong className="font-mono-tech">{barnId || 'Tất cả'}</strong>
          </p>
          <p>
            Khoảng thời gian: <strong className="font-mono-tech">{timeRange}</strong>
          </p>
        </div>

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
