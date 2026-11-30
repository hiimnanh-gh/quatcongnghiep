import { useMemo, useState } from 'react';
import { Router } from 'lucide-react';
import { ConnectionIndicator } from '@/components/common/ConnectionIndicator';
import { CardContainer } from '@/components/data-display/CardContainer';
import { EmptyState } from '@/components/feedback/EmptyState';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { useBarns } from '@/features/barns/hooks/useBarns';
import { GatewayDetailPanel } from '@/features/settings/components/devices/GatewayDetailPanel';
import { useGateways, useUpdateGateway } from '@/features/settings/hooks/useGateways';
import { cn } from '@/utils/cnUtility';

export function GatewayManagement({ onDirtyChange }) {
  const { data: gateways = [], isLoading } = useGateways();
  const { data: barns = [] } = useBarns();
  const updateGateway = useUpdateGateway();
  const [selectedGatewayId, setSelectedGatewayId] = useState(null);

  const activeGateway = useMemo(() => {
    if (gateways.length === 0) return null;
    return gateways.find((gw) => gw.id === selectedGatewayId) || gateways[0];
  }, [gateways, selectedGatewayId]);

  return (
    <CardContainer
      title="Quản lý Gateway & Bộ điều khiển"
      description="Theo dõi trạng thái kết nối, firmware và cập nhật thông tin hiển thị cho các gateway tại chuồng."
    >
      {isLoading && gateways.length === 0 ? (
        <div className="h-44 animate-pulse rounded-[var(--radius-md)] bg-[var(--bg-muted)]" />
      ) : gateways.length === 0 ? (
        <EmptyState
          title="Chưa có gateway nào"
          description="Không tìm thấy bộ điều khiển trung tâm trong hệ thống."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-5">
            {gateways.map((gw) => {
              const isSelected = activeGateway?.id === gw.id;
              return (
                <button
                  key={gw.id}
                  type="button"
                  onClick={() => setSelectedGatewayId(gw.id)}
                  className={cn(
                    'w-full rounded-[var(--radius-md)] border p-3.5 text-left transition-colors',
                    isSelected
                      ? 'border-[var(--brand-primary)] bg-[var(--bg-muted)]'
                      : 'border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-muted)]'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
                      <Router className="h-4 w-4 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
                      <span>{gw.name}</span>
                    </div>
                    <ConnectionIndicator
                      status={
                        gw.connectionStatus === CONNECTION_STATUS.ONLINE
                          ? 'connected'
                          : 'disconnected'
                      }
                      size="sm"
                    />
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
                    <span>{gw.id}</span>
                    <span>•</span>
                    <span>{gw.protocol}</span>
                    <span>•</span>
                    <span>{gw.firmwareVersion}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-4">
              <GatewayDetailPanel
                gateway={activeGateway}
                barns={barns}
                isSubmitting={updateGateway.isPending}
                onDirtyChange={onDirtyChange}
                onSubmit={(values) => {
                  if (!activeGateway) return;
                  updateGateway.mutate({
                    gatewayId: activeGateway.id,
                    updates: values,
                  });
                }}
              />
            </div>
          </div>
        </div>
      )}
    </CardContainer>
  );
}
