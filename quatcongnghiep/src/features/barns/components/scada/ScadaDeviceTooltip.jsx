import { formatMeasurement } from '@/utils/formatMeasurement';

/**
 * Lightweight SVG tooltip rendered near hovered fan or sensor node.
 */
export function ScadaDeviceTooltip({ hovered, scadaFans = [], scadaSensors = [] }) {
  if (!hovered) return null;

  let title = hovered.id;
  let subtitle = '';

  if (hovered.type === 'fan') {
    const node = scadaFans.find((item) => item.deviceId === hovered.id);
    title = node?.fan?.name || hovered.id;
    const speed = node?.telemetry?.actualSpeed;
    subtitle =
      node?.telemetry?.connectionStatus === 'offline'
        ? 'Ngoại tuyến'
        : `${node?.telemetry?.actualOperatingState || 'unknown'}${typeof speed === 'number' ? ` · ${speed}%` : ''}`;
  } else {
    const node = scadaSensors.find((item) => item.deviceId === hovered.id);
    title = node?.sensor?.name || hovered.id;
    const { displayText } = formatMeasurement(
      node?.reading?.quality === 'valid' ? node?.reading?.value : null,
      node?.sensor?.unit || ''
    );
    subtitle = `Giá trị: ${displayText}`;
  }

  const boxWidth = 176;
  const clampedX = Math.min(Math.max(hovered.x - boxWidth / 2, 16), 1000 - boxWidth - 16);
  const clampedY = hovered.y > 90 ? hovered.y - 68 : hovered.y + 36;

  return (
    <g pointerEvents="none" transform={`translate(${clampedX}, ${clampedY})`}>
      <rect
        x={0}
        y={0}
        width={boxWidth}
        height={44}
        rx={6}
        fill="var(--bg-elevated)"
        stroke="var(--border-strong)"
        strokeWidth={1.2}
      />
      <text x={10} y={18} fill="var(--text-primary)" fontSize={11} fontWeight={600}>
        {title}
      </text>
      <text x={10} y={34} fill="var(--text-secondary)" fontSize={10}>
        {subtitle}
      </text>
    </g>
  );
}
