import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { DEVICE_STATUS } from '@/constants/deviceStatus';
import { useMediaQuery } from '@/hooks/useMediaQuery';

function resolveFanVisual(telemetry) {
  if (!telemetry || telemetry.connectionStatus === CONNECTION_STATUS.UNKNOWN) {
    return {
      stroke: 'var(--status-unknown)',
      fill: 'var(--bg-muted)',
      badge: '?',
      statusText: 'Chưa xác định',
      isConfirmedRunning: false,
    };
  }
  if (telemetry.connectionStatus === CONNECTION_STATUS.OFFLINE) {
    return {
      stroke: 'var(--status-offline)',
      fill: 'var(--bg-muted)',
      badge: 'OFF',
      statusText: 'Ngoại tuyến',
      isConfirmedRunning: false,
    };
  }
  if (telemetry.connectionStatus !== CONNECTION_STATUS.ONLINE) {
    return {
      stroke: 'var(--status-warning)',
      fill: 'var(--status-warning-bg)',
      badge: 'CŨ',
      statusText: 'Dữ liệu cũ',
      isConfirmedRunning: false,
    };
  }

  switch (telemetry.actualOperatingState) {
    case DEVICE_STATUS.RUNNING:
      return {
        stroke: 'var(--status-running)',
        fill: 'var(--status-running-bg)',
        badge: typeof telemetry.actualSpeed === 'number' ? `${telemetry.actualSpeed}%` : 'ON',
        statusText: 'Đang hoạt động',
        isConfirmedRunning: true,
      };
    case DEVICE_STATUS.STARTING:
    case DEVICE_STATUS.STOPPING:
      return {
        stroke: 'var(--status-starting)',
        fill: 'var(--status-starting-bg)',
        badge: '...',
        statusText: 'Đang chuyển trạng thái',
        isConfirmedRunning: false,
      };
    case DEVICE_STATUS.FAULT:
      return {
        stroke: 'var(--status-fault)',
        fill: 'var(--status-fault-bg)',
        badge: '!',
        statusText: 'Gặp sự cố',
        isConfirmedRunning: false,
      };
    case DEVICE_STATUS.STOPPED:
      return {
        stroke: 'var(--status-stopped)',
        fill: 'var(--bg-muted)',
        badge: '0%',
        statusText: 'Đã dừng',
        isConfirmedRunning: false,
      };
    default:
      return {
        stroke: 'var(--status-unknown)',
        fill: 'var(--bg-muted)',
        badge: '?',
        statusText: 'Chưa xác định',
        isConfirmedRunning: false,
      };
  }
}

/**
 * Interactive SVG exhaust fan component with semantic status, reduced-motion respect,
 * and confirmed-only blade rotation.
 */
export function ScadaFan({
  deviceId,
  x,
  y,
  fan,
  telemetry,
  selected = false,
  showDeviceId = true,
  onSelect,
  onHover,
}) {
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const visual = resolveFanVisual(telemetry);
  const shouldSpin = visual.isConfirmedRunning && !prefersReducedMotion;
  const speedPercent = telemetry?.actualSpeed ?? 50;
  const spinDuration = `${Math.max(0.55, 2.2 - (speedPercent / 100) * 1.4).toFixed(2)}s`;

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect?.(deviceId);
    }
  };

  return (
    <g
      role="button"
      tabIndex={0}
      data-scada-interactive="true"
      aria-label={`${fan?.name || deviceId} — ${visual.statusText}`}
      aria-pressed={selected}
      transform={`translate(${x}, ${y})`}
      onClick={(event) => {
        event.stopPropagation();
        onSelect?.(deviceId);
      }}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => onHover?.({ type: 'fan', id: deviceId, x, y })}
      onMouseLeave={() => onHover?.(null)}
      className="cursor-pointer focus:outline-none"
    >
      {selected && (
        <circle
          cx={0}
          cy={0}
          r={27}
          fill="none"
          stroke="var(--brand-primary)"
          strokeWidth={3}
          strokeDasharray="4 2"
        />
      )}

      <circle cx={0} cy={0} r={22} fill={visual.fill} stroke={visual.stroke} strokeWidth={2.5} />

      <g
        className={shouldSpin ? 'scada-fan-spin' : undefined}
        style={shouldSpin ? { '--fan-spin-duration': spinDuration } : undefined}
      >
        <path d="M 0 -2 C 5 -14 13 -12 8 -2 Z" fill={visual.stroke} />
        <path d="M 2 0 C 14 5 12 13 2 8 Z" fill={visual.stroke} />
        <path d="M 0 2 C -5 14 -13 12 -8 2 Z" fill={visual.stroke} />
        <path d="M -2 0 C -14 -5 -12 -13 -2 -8 Z" fill={visual.stroke} />
        <circle
          cx={0}
          cy={0}
          r={3.5}
          fill="var(--bg-surface)"
          stroke={visual.stroke}
          strokeWidth={1.5}
        />
      </g>

      <rect
        x={-20}
        y={25}
        width={40}
        height={15}
        rx={4}
        fill="var(--bg-surface)"
        stroke={visual.stroke}
        strokeWidth={1}
      />
      <text
        x={0}
        y={35.5}
        textAnchor="middle"
        fill="var(--text-primary)"
        fontSize={9}
        fontWeight={700}
        className="font-mono-tech"
      >
        {visual.badge}
      </text>

      {showDeviceId && (
        <text
          x={-28}
          y={4}
          textAnchor="end"
          fill="var(--text-secondary)"
          fontSize={10}
          fontWeight={600}
          className="font-mono-tech"
        >
          {fan?.code || deviceId}
        </text>
      )}
    </g>
  );
}
