import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { StatusBadge } from '@/components/common/StatusBadge';
import { CardContainer } from '@/components/data-display/CardContainer';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { DEVICE_STATUS } from '@/constants/deviceStatus';
import { useMediaQuery } from '@/hooks/useMediaQuery';

/**
 * Reusable native SVG technical fan visualization respecting prefers-reduced-motion
 * and animating rotation only when fresh telemetry confirms RUNNING.
 */
export function FanVisualization({ fan, telemetry }) {
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const isOnline = telemetry?.connectionStatus === CONNECTION_STATUS.ONLINE;
  const isRunning = isOnline && telemetry?.actualOperatingState === DEVICE_STATUS.RUNNING;
  const isFault = isOnline && telemetry?.actualOperatingState === DEVICE_STATUS.FAULT;
  const shouldSpin = isRunning && !prefersReducedMotion;

  const confirmedSpeed =
    isOnline && typeof telemetry?.actualSpeed === 'number' ? telemetry.actualSpeed : null;

  const spinDuration = `${Math.max(0.5, 2.2 - ((confirmedSpeed || 50) / 100) * 1.4).toFixed(2)}s`;

  const ringColor = !isOnline
    ? 'var(--status-offline)'
    : isFault
      ? 'var(--status-fault)'
      : isRunning
        ? 'var(--status-running)'
        : 'var(--status-stopped)';

  return (
    <CardContainer
      title="Mô phỏng trực quan quạt"
      description="Chỉ quay khi telemetry hợp lệ xác nhận quạt đang chạy"
      actions={<StatusBadge status={telemetry?.actualOperatingState || 'unknown'} size="sm" />}
    >
      <div className="flex flex-col items-center gap-4 py-2">
        <svg
          role="img"
          aria-label={`Trạng thái quạt ${fan?.name || ''}: ${telemetry?.actualOperatingState || 'unknown'}`}
          viewBox="0 0 220 220"
          className="h-52 w-52"
        >
          {/* Outer industrial housing */}
          <rect
            x={14}
            y={14}
            width={192}
            height={192}
            rx={28}
            fill="var(--bg-muted)"
            stroke="var(--border-strong)"
            strokeWidth={3}
          />
          <circle
            cx={110}
            cy={110}
            r={78}
            fill="var(--bg-surface)"
            stroke={ringColor}
            strokeWidth={4}
          />

          {/* Outer <g> keeps SVG translation separate from CSS spin transform */}
          <g transform="translate(110, 110)">
            <g
              className={shouldSpin ? 'scada-fan-spin' : undefined}
              style={shouldSpin ? { '--fan-spin-duration': spinDuration } : undefined}
            >
              <path d="M 0 -6 C 22 -58 56 -48 34 -6 Z" fill={ringColor} />
              <path d="M 6 0 C 58 22 48 56 6 34 Z" fill={ringColor} />
              <path d="M 0 6 C -22 58 -56 48 -34 6 Z" fill={ringColor} />
              <path d="M -6 0 C -58 -22 -48 -56 -6 -34 Z" fill={ringColor} />
              <circle
                cx={0}
                cy={0}
                r={14}
                fill="var(--bg-elevated)"
                stroke={ringColor}
                strokeWidth={3}
              />
            </g>
          </g>
        </svg>

        <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
          <ConnectionIndicator
            status={
              telemetry?.connectionStatus === CONNECTION_STATUS.ONLINE
                ? 'connected'
                : telemetry?.connectionStatus === CONNECTION_STATUS.OFFLINE
                  ? 'disconnected'
                  : 'unknown'
            }
            size="sm"
          />
          <span className="font-mono-tech text-text-primary font-semibold">
            Tốc độ xác nhận: {confirmedSpeed !== null ? `${confirmedSpeed}%` : '—'}
          </span>
        </div>
      </div>
    </CardContainer>
  );
}
