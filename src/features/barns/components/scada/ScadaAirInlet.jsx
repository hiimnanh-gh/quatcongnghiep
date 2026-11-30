/**
 * Render air intake louvers/cooling pads on the intake wall of the SVG schematic.
 */
export function ScadaAirInlet({ intakes = [], showLabels = true }) {
  return (
    <g aria-label="Cửa lấy gió">
      {intakes.map((intake) => (
        <g key={intake.id}>
          <rect
            x={intake.x}
            y={intake.y}
            width={intake.width}
            height={intake.height}
            rx={4}
            fill="var(--status-starting)"
            fillOpacity={0.25}
            stroke="var(--status-starting)"
            strokeWidth={2}
          />
          {showLabels && (
            <text
              x={intake.x + intake.width + 8}
              y={intake.y + intake.height / 2 + 4}
              fill="var(--text-secondary)"
              fontSize={10}
              fontWeight={600}
            >
              Cửa gió vào
            </text>
          )}
        </g>
      ))}
    </g>
  );
}
