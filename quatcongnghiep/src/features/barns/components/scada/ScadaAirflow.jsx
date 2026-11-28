/**
 * Schematic directional airflow indicators (non-CFD, clearly labeled as schematic/simulated).
 */
export function ScadaAirflow({ intakes = [], fans = [], visible = true }) {
  if (!visible || intakes.length === 0 || fans.length === 0) {
    return null;
  }

  const lanes = [130, 250, 370];

  return (
    <g aria-label="Hướng luồng gió sơ đồ (mô phỏng)">
      <defs>
        <marker
          id="scada-airflow-arrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--status-starting)" fillOpacity={0.65} />
        </marker>
      </defs>

      {lanes.map((y, idx) => (
        <line
          key={`lane-${idx}`}
          x1={70}
          y1={y}
          x2={910}
          y2={y}
          stroke="var(--status-starting)"
          strokeOpacity={0.45}
          strokeWidth={2}
          strokeDasharray="10 8"
          markerEnd="url(#scada-airflow-arrow)"
        />
      ))}

      <rect
        x={375}
        y={18}
        width={250}
        height={20}
        rx={10}
        fill="var(--bg-surface)"
        stroke="var(--border-default)"
      />
      <text
        x={500}
        y={32}
        textAnchor="middle"
        fill="var(--text-secondary)"
        fontSize={10}
        fontWeight={500}
      >
        Luồng gió minh họa theo sơ đồ (mô phỏng)
      </text>
    </g>
  );
}
