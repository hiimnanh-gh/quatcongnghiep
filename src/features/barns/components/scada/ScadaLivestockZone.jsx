/**
 * Render barn perimeter, livestock pens, and walking corridors inside the SVG schematic.
 */
export function ScadaLivestockZone({ width = 1000, height = 500, pens = [], corridors = [] }) {
  return (
    <g aria-label="Khu vực chuồng nuôi và lối đi">
      <rect
        x={12}
        y={12}
        width={width - 24}
        height={height - 24}
        rx={12}
        fill="var(--bg-surface)"
        stroke="var(--border-strong)"
        strokeWidth={3}
      />

      {corridors.map((corridor) => (
        <g key={corridor.id}>
          <rect
            x={corridor.x}
            y={corridor.y}
            width={corridor.width}
            height={corridor.height}
            rx={6}
            fill="var(--bg-muted)"
            stroke="var(--border-default)"
            strokeDasharray="6 4"
            strokeWidth={1.5}
          />
          <text
            x={corridor.x + corridor.width / 2}
            y={corridor.y + corridor.height / 2 + 4}
            textAnchor="middle"
            fill="var(--text-muted)"
            fontSize={11}
            fontWeight={500}
          >
            Lối đi kỹ thuật
          </text>
        </g>
      ))}

      {pens.map((pen) => (
        <g key={pen.id}>
          <rect
            x={pen.x}
            y={pen.y}
            width={pen.width}
            height={pen.height}
            rx={8}
            fill="var(--brand-primary-subtle)"
            fillOpacity={0.35}
            stroke="var(--border-default)"
            strokeWidth={1.5}
          />
          <text
            x={pen.x + 14}
            y={pen.y + 24}
            fill="var(--text-secondary)"
            fontSize={13}
            fontWeight={600}
          >
            {pen.label}
          </text>
        </g>
      ))}
    </g>
  );
}
