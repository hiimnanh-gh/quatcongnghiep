import { useState } from 'react';
import { ScadaAirInlet } from '@/features/barns/components/scada/ScadaAirInlet';
import { ScadaAirflow } from '@/features/barns/components/scada/ScadaAirflow';
import { ScadaDeviceTooltip } from '@/features/barns/components/scada/ScadaDeviceTooltip';
import { ScadaFan } from '@/features/barns/components/scada/ScadaFan';
import { ScadaLivestockZone } from '@/features/barns/components/scada/ScadaLivestockZone';
import { ScadaSensor } from '@/features/barns/components/scada/ScadaSensor';
import { cn } from '@/utils/cnUtility';

/**
 * Interactive responsive SVG SCADA canvas with zoom, pan, and accessible device selection.
 */
export function ScadaCanvas({ scada, viewport, selectedDevice, onSelectFan, onSelectSensor }) {
  const [hovered, setHovered] = useState(null);
  const { width, height, corridors, pens, intakes, scadaFans, scadaSensors, gateway } = scada;

  return (
    <div className="space-y-3">
      <div
        className={cn(
          'border-border-default bg-bg-canvas relative overflow-hidden rounded-[var(--radius-lg)] border select-none',
          viewport.isPanning ? 'cursor-grabbing' : 'cursor-grab'
        )}
        style={{ touchAction: viewport.zoom > 1 ? 'none' : 'pan-y' }}
        onPointerDown={viewport.handlePointerDown}
        onPointerMove={viewport.handlePointerMove}
        onPointerUp={viewport.handlePointerUp}
        onPointerCancel={viewport.handlePointerUp}
        onPointerLeave={viewport.handlePointerUp}
      >
        <svg
          role="img"
          aria-label="Sơ đồ SCADA 2D chuồng nuôi"
          viewBox={`0 0 ${width} ${height}`}
          className="block h-auto w-full"
        >
          <g
            transform={`translate(${viewport.pan.x}, ${viewport.pan.y}) scale(${viewport.zoom})`}
            style={{ transformOrigin: `${width / 2}px ${height / 2}px` }}
          >
            <ScadaLivestockZone width={width} height={height} pens={pens} corridors={corridors} />

            <ScadaAirInlet intakes={intakes} showLabels={viewport.showDeviceIds} />

            <ScadaAirflow intakes={intakes} fans={scadaFans} visible={viewport.showAirflow} />

            {gateway && (
              <g transform="translate(26, 20)" aria-label={`Gateway ${gateway.id}`}>
                <rect
                  x={0}
                  y={0}
                  width={126}
                  height={24}
                  rx={5}
                  fill="var(--bg-elevated)"
                  stroke={
                    gateway.connectionStatus === 'online'
                      ? 'var(--status-running)'
                      : 'var(--status-offline)'
                  }
                  strokeWidth={1.2}
                />
                <circle
                  cx={12}
                  cy={12}
                  r={4}
                  fill={
                    gateway.connectionStatus === 'online'
                      ? 'var(--status-running)'
                      : 'var(--status-offline)'
                  }
                />
                <text
                  x={22}
                  y={16}
                  fill="var(--text-primary)"
                  fontSize={10}
                  fontWeight={600}
                  className="font-mono-tech"
                >
                  GW: {gateway.id}
                </text>
              </g>
            )}

            {scadaFans.map((node) => (
              <ScadaFan
                key={node.deviceId}
                deviceId={node.deviceId}
                x={node.x}
                y={node.y}
                fan={node.fan}
                telemetry={node.telemetry}
                selected={selectedDevice?.type === 'fan' && selectedDevice?.id === node.deviceId}
                showDeviceId={viewport.showDeviceIds}
                onSelect={onSelectFan}
                onHover={setHovered}
              />
            ))}

            {scadaSensors.map((node) => (
              <ScadaSensor
                key={node.deviceId}
                deviceId={node.deviceId}
                x={node.x}
                y={node.y}
                sensor={node.sensor}
                reading={node.reading}
                selected={selectedDevice?.type === 'sensor' && selectedDevice?.id === node.deviceId}
                showLabel={viewport.showSensorLabels}
                showDeviceId={viewport.showDeviceIds}
                onSelect={onSelectSensor}
                onHover={setHovered}
              />
            ))}

            <ScadaDeviceTooltip
              hovered={hovered}
              scadaFans={scadaFans}
              scadaSensors={scadaSensors}
            />
          </g>
        </svg>
      </div>

      {/* Accessible device quick-selection outside SVG for keyboard/mobile users */}
      <div
        className="flex flex-wrap items-center gap-1.5"
        aria-label="Chọn nhanh thiết bị trên sơ đồ"
      >
        <span className="text-text-muted mr-1 text-xs font-medium">Chọn nhanh:</span>
        {scadaFans.map((node) => {
          const isSelected = selectedDevice?.type === 'fan' && selectedDevice?.id === node.deviceId;
          return (
            <button
              key={node.deviceId}
              type="button"
              onClick={() => onSelectFan(node.deviceId)}
              aria-pressed={isSelected}
              className={cn(
                'font-mono-tech transition-interactive rounded-[var(--radius-sm)] border px-2 py-1 text-[11px] font-medium',
                isSelected
                  ? 'border-brand-primary bg-brand-primary-subtle text-brand-primary'
                  : 'border-border-default bg-bg-surface text-text-secondary hover:text-text-primary'
              )}
            >
              {node.fan?.code || node.deviceId}
            </button>
          );
        })}
        {scadaSensors.map((node) => {
          const isSelected =
            selectedDevice?.type === 'sensor' && selectedDevice?.id === node.deviceId;
          return (
            <button
              key={node.deviceId}
              type="button"
              onClick={() => onSelectSensor(node.deviceId)}
              aria-pressed={isSelected}
              className={cn(
                'font-mono-tech transition-interactive rounded-[var(--radius-sm)] border px-2 py-1 text-[11px] font-medium',
                isSelected
                  ? 'border-brand-primary bg-brand-primary-subtle text-brand-primary'
                  : 'border-border-default bg-bg-surface text-text-secondary hover:text-text-primary'
              )}
            >
              {node.deviceId}
            </button>
          );
        })}
      </div>
    </div>
  );
}
