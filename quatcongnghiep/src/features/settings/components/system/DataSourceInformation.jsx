import { Database, Radio } from 'lucide-react';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Badge } from '@/components/ui/badge';
import { envConfig } from '@/config/envConfig';

export function DataSourceInformation() {
  const isMockMode = envConfig.VITE_USE_MOCK_DATA;

  return (
    <CardContainer
      title="Nguồn dữ liệu & Kết nối thời gian thực"
      description="Trạng thái kết nối dịch vụ dữ liệu và kênh telemetry."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
              <Database className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
              <span>Nguồn dữ liệu đang hoạt động</span>
            </div>
            <Badge variant={isMockMode ? 'info' : 'success'}>
              {isMockMode ? 'Mock Repository (Demo)' : 'REST API'}
            </Badge>
          </div>
          <p className="mt-2 font-mono text-xs text-[var(--text-muted)]">
            {isMockMode ? 'mock://agrivent-local-repository' : envConfig.VITE_API_BASE_URL}
          </p>
        </div>

        <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
              <Radio className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
              <span>Kênh WebSocket / MQTT</span>
            </div>
            <Badge variant="outline">Chưa kết nối (Chế độ mô phỏng)</Badge>
          </div>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            Telemetry được cập nhật định kỳ qua TanStack Query polling thay vì WebSocket trực tiếp.
          </p>
        </div>
      </div>
    </CardContainer>
  );
}
