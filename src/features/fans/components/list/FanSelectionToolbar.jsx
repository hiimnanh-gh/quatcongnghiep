import { Sliders, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Multi-fan selection bar for opening GroupControlDialog.
 */
export function FanSelectionToolbar({
  selectedCount = 0,
  canControl = false,
  onOpenGroupControl,
  onClearSelection,
}) {
  if (selectedCount === 0 || !canControl) return null;

  return (
    <div
      role="region"
      aria-label="Thanh thao tác nhóm quạt"
      className="border-brand-primary/40 bg-brand-primary-subtle/50 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border px-4 py-2.5"
    >
      <span className="text-text-primary text-sm font-medium">
        Đã chọn <strong className="font-mono-tech">{selectedCount}</strong> quạt để điều khiển nhóm
      </span>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          onClick={onOpenGroupControl}
          leadingIcon={<Sliders className="h-4 w-4" />}
        >
          Điều khiển nhóm
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClearSelection}
          leadingIcon={<X className="h-4 w-4" />}
        >
          Bỏ chọn
        </Button>
      </div>
    </div>
  );
}
