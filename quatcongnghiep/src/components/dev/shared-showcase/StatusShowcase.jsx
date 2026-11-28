import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { LastUpdated } from '@/components/common/LastUpdated';
import { ModeBadge } from '@/components/common/ModeBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { TrendIndicator } from '@/components/data-display/TrendIndicator';

const DEMO_STATUSES = [
  'running',
  'stopped',
  'starting',
  'stopping',
  'fault',
  'offline',
  'unknown',
  'pending',
  'warning',
  'critical',
  'stale',
];

export function StatusShowcase() {
  const recent = '2026-11-29T04:40:00+07:00';
  const old = '2026-11-29T03:00:00+07:00';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {DEMO_STATUSES.map((st) => (
          <StatusBadge key={st} status={st} />
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-2">
        <ConnectionIndicator status="connected" lastSeen={recent} />
        <ConnectionIndicator status="disconnected" />
        <ConnectionIndicator status="connecting" />
        <ConnectionIndicator status="reconnecting" />
        <ConnectionIndicator status="stale" />
        <ConnectionIndicator status="unknown" />
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <ModeBadge mode="AUTO" showDescription />
        <ModeBadge mode="REMOTE" showDescription />
        <ModeBadge mode="LOCAL" showDescription />
        <ModeBadge mode="UNKNOWN" showDescription />
      </div>

      <div className="flex flex-wrap items-center gap-6 pt-2">
        <LastUpdated timestamp={recent} />
        <LastUpdated timestamp={old} staleAfter={60 * 1000} />
        <LastUpdated timestamp={null} />
        <TrendIndicator
          direction="down"
          value={4.5}
          unit="%"
          sentiment="positive"
          comparisonLabel="tiết kiệm"
        />
        <TrendIndicator
          direction="up"
          value={2.1}
          unit="kW"
          sentiment="negative"
          comparisonLabel="tăng tải"
        />
      </div>
    </div>
  );
}
