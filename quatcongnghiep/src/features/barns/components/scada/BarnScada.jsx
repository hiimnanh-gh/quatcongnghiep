import { CardContainer } from '@/components/data-display/CardContainer';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ScadaCanvas } from '@/features/barns/components/scada/ScadaCanvas';
import { ScadaConnectionIndicator } from '@/features/barns/components/scada/ScadaConnectionIndicator';
import { ScadaDevicePanel } from '@/features/barns/components/scada/ScadaDevicePanel';
import { ScadaLegend } from '@/features/barns/components/scada/ScadaLegend';
import { ScadaToolbar } from '@/features/barns/components/scada/ScadaToolbar';
import { useBarnScada } from '@/features/barns/hooks/useBarnScada';
import { useScadaViewport } from '@/features/barns/hooks/useScadaViewport';
import { useSelectedDevice } from '@/features/barns/hooks/useSelectedDevice';
import { cn } from '@/utils/cnUtility';

/**
 * Interactive 2D SCADA container combining toolbar, SVG canvas, legend, and device panel.
 */
export function BarnScada({ layout, fans, fanTelemetry, sensors, sensorReadings, gateway }) {
  const viewport = useScadaViewport();
  const { selectedDevice, selectFan, selectSensor, clearSelection } = useSelectedDevice();

  const scada = useBarnScada({
    layout,
    fans,
    fanTelemetry,
    sensors,
    sensorReadings,
    gateway,
  });

  if (!scada.hasLayout) {
    return (
      <CardContainer title="Sơ đồ SCADA 2D" description="Giám sát bố trí thiết bị trong chuồng">
        <EmptyState
          title="Chưa có cấu hình sơ đồ cho chuồng này"
          description="Hồ sơ chuồng nuôi chưa được gán tọa độ bố trí quạt và cảm biến."
        />
      </CardContainer>
    );
  }

  return (
    <div
      className={cn(
        viewport.isFullscreen && 'bg-bg-canvas fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6'
      )}
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8 xl:col-span-9">
          <CardContainer
            title="Sơ đồ SCADA 2D"
            description="Nhấn vào quạt hoặc cảm biến để xem thông số chi tiết"
            actions={
              <ScadaConnectionIndicator gateway={gateway} isFictionalDemo={scada.isFictionalDemo} />
            }
          >
            <div className="space-y-3">
              <ScadaToolbar
                zoom={viewport.zoom}
                minZoom={viewport.minZoom}
                maxZoom={viewport.maxZoom}
                isFullscreen={viewport.isFullscreen}
                showAirflow={viewport.showAirflow}
                showSensorLabels={viewport.showSensorLabels}
                showDeviceIds={viewport.showDeviceIds}
                hasSelection={Boolean(selectedDevice)}
                onZoomIn={viewport.zoomIn}
                onZoomOut={viewport.zoomOut}
                onResetView={viewport.resetView}
                onFitToContainer={viewport.fitToContainer}
                onToggleFullscreen={viewport.toggleFullscreen}
                onToggleAirflow={viewport.toggleAirflow}
                onToggleSensorLabels={viewport.toggleSensorLabels}
                onToggleDeviceIds={viewport.toggleDeviceIds}
                onClearSelection={clearSelection}
              />

              <ScadaCanvas
                scada={scada}
                viewport={viewport}
                selectedDevice={selectedDevice}
                onSelectFan={selectFan}
                onSelectSensor={selectSensor}
              />

              <ScadaLegend dimensionsLabel={scada.dimensionsLabel} />
            </div>
          </CardContainer>
        </div>

        <div className="min-w-0 lg:col-span-4 xl:col-span-3">
          <ScadaDevicePanel
            selectedDevice={selectedDevice}
            scada={scada}
            onClose={clearSelection}
          />
        </div>
      </div>
    </div>
  );
}
