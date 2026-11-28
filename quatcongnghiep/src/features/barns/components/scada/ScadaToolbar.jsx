import {
  Maximize,
  Minimize,
  RotateCcw,
  Scan,
  Tag,
  Thermometer,
  Wind,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { cn } from '@/utils/cnUtility';

/**
 * Toolbar for SCADA viewport zoom, reset, fit, fullscreen, and layer toggles.
 */
export function ScadaToolbar({
  zoom,
  minZoom,
  maxZoom,
  isFullscreen,
  showAirflow,
  showSensorLabels,
  showDeviceIds,
  hasSelection,
  onZoomIn,
  onZoomOut,
  onResetView,
  onFitToContainer,
  onToggleFullscreen,
  onToggleAirflow,
  onToggleSensorLabels,
  onToggleDeviceIds,
  onClearSelection,
}) {
  return (
    <div
      role="toolbar"
      aria-label="Công cụ điều khiển sơ đồ SCADA"
      className="border-border-default bg-bg-muted/40 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border p-2"
    >
      <div className="flex flex-wrap items-center gap-1">
        <IconButton
          ariaLabel="Phóng to sơ đồ"
          onClick={onZoomIn}
          disabled={zoom >= maxZoom}
          className="h-8 w-8 min-h-0 min-w-0"
        >
          <ZoomIn className="h-4 w-4" />
        </IconButton>

        <span className="font-mono-tech text-text-secondary min-w-[3.25rem] text-center text-xs font-medium">
          {Math.round(zoom * 100)}%
        </span>

        <IconButton
          ariaLabel="Thu nhỏ sơ đồ"
          onClick={onZoomOut}
          disabled={zoom <= minZoom}
          className="h-8 w-8 min-h-0 min-w-0"
        >
          <ZoomOut className="h-4 w-4" />
        </IconButton>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onResetView}
          leadingIcon={<RotateCcw className="h-3.5 w-3.5" />}
          className="h-8 px-2 text-xs"
        >
          Đặt lại
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onFitToContainer}
          leadingIcon={<Scan className="h-3.5 w-3.5" />}
          className="h-8 px-2 text-xs"
        >
          Vừa khung
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          type="button"
          variant={showAirflow ? 'secondary' : 'outline'}
          size="sm"
          aria-pressed={showAirflow}
          onClick={onToggleAirflow}
          leadingIcon={<Wind className="h-3.5 w-3.5" />}
          className="h-8 px-2.5 text-xs"
        >
          Luồng gió
        </Button>

        <Button
          type="button"
          variant={showSensorLabels ? 'secondary' : 'outline'}
          size="sm"
          aria-pressed={showSensorLabels}
          onClick={onToggleSensorLabels}
          leadingIcon={<Thermometer className="h-3.5 w-3.5" />}
          className="h-8 px-2.5 text-xs"
        >
          Nhãn cảm biến
        </Button>

        <Button
          type="button"
          variant={showDeviceIds ? 'secondary' : 'outline'}
          size="sm"
          aria-pressed={showDeviceIds}
          onClick={onToggleDeviceIds}
          leadingIcon={<Tag className="h-3.5 w-3.5" />}
          className="h-8 px-2.5 text-xs"
        >
          Mã thiết bị
        </Button>

        {hasSelection && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClearSelection}
            leadingIcon={<X className="h-3.5 w-3.5" />}
            className="h-8 px-2 text-xs"
          >
            Bỏ chọn
          </Button>
        )}

        <IconButton
          ariaLabel={isFullscreen ? 'Thu nhỏ màn hình SCADA' : 'Mở rộng toàn màn hình SCADA'}
          onClick={onToggleFullscreen}
          className={cn('h-8 w-8 min-h-0 min-w-0', isFullscreen && 'bg-bg-surface')}
        >
          {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
        </IconButton>
      </div>
    </div>
  );
}
