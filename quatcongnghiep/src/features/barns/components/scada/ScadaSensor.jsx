import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { SENSOR_QUALITY } from '@/constants/sensorType';
import { formatMeasurement } from '@/utils/formatMeasurement';

function resolveSensorVisual(sensor, reading) {
  if (!sensor || sensor.connectionStatus === CONNECTION_STATUS.OFFLINE) {
    return { stroke: 'var(--status-offline)', fill: 'var(--bg-muted)', label: 'Ngoại tuyến' };
  }
  if (
    !reading ||
    reading.quality === SENSOR_QUALITY.MISSING ||
    reading.quality === SENSOR_QUALITY.INVALID
  ) {
    return {
      stroke: 'var(--status-fault)',
      fill: 'var(--status-fault-bg)',
      label: 'Lỗi/Thiếu dữ liệu',
    };
  }
  if (
    reading.quality === SENSOR_QUALITY.STALE ||
    sensor.connectionStatus === CONNECTION_STATUS.STALE
  ) {
    return {
      stroke: 'var(--status-warning)',
      fill: 'var(--status-warning-bg)',
      label: 'Dữ liệu cũ',
    };
  }
  return { stroke: 'var(--status-running)', fill: 'var(--bg-surface)', label: 'Hợp lệ' };
}

/**
 * Interactive SVG sensor node displaying reading, engineering unit, quality, and ID.
 */
export function ScadaSensor({
  deviceId,
  x,
  y,
  sensor,
  reading,
  selected = false,
  showLabel = true,
  showDeviceId = true,
  onSelect,
  onHover,
}) {
  const visual = resolveSensorVisual(sensor, reading);
  const isAvailable =
    sensor?.connectionStatus === CONNECTION_STATUS.ONLINE &&
    reading?.quality === SENSOR_QUALITY.VALID;

  const { displayText } = formatMeasurement(
    isAvailable ? reading.value : null,
    sensor?.unit || reading?.unit || '',
    { precision: 1 }
  );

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
      aria-label={`${sensor?.name || deviceId}: ${displayText} (${visual.label})`}
      aria-pressed={selected}
      transform={`translate(${x}, ${y})`}
      onClick={(event) => {
        event.stopPropagation();
        onSelect?.(deviceId);
      }}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => onHover?.({ type: 'sensor', id: deviceId, x, y })}
      onMouseLeave={() => onHover?.(null)}
      className="cursor-pointer focus:outline-none"
    >
      {selected && (
        <circle
          cx={0}
          cy={0}
          r={19}
          fill="none"
          stroke="var(--brand-primary)"
          strokeWidth={2.5}
          strokeDasharray="3 2"
        />
      )}

      <circle cx={0} cy={0} r={14} fill={visual.fill} stroke={visual.stroke} strokeWidth={2} />

      <circle cx={0} cy={0} r={4.5} fill={visual.stroke} />

      {showLabel && (
        <g transform="translate(0, -22)">
          <rect
            x={-36}
            y={-12}
            width={72}
            height={18}
            rx={5}
            fill="var(--bg-elevated)"
            stroke={visual.stroke}
            strokeWidth={1}
          />
          <text
            x={0}
            y={0}
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize={10}
            fontWeight={700}
            className="font-mono-tech"
          >
            {displayText}
          </text>
        </g>
      )}

      {showDeviceId && (
        <text
          x={0}
          y={26}
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontSize={9}
          fontWeight={600}
          className="font-mono-tech"
        >
          {deviceId}
        </text>
      )}
    </g>
  );
}
