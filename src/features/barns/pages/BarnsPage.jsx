import { useState } from 'react';
import { StaleDataBanner } from '@/components/feedback/StaleDataBanner';
import { PERMISSIONS } from '@/constants/permissions';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { BarnFilters } from '@/features/barns/components/BarnFilters';
import { BarnGrid } from '@/features/barns/components/BarnGrid';
import { BarnSkeleton } from '@/features/barns/components/BarnSkeleton';
import { BarnsHeader } from '@/features/barns/components/BarnsHeader';
import { BarnSummaryCards } from '@/features/barns/components/BarnSummaryCards';
import { BarnTable } from '@/features/barns/components/BarnTable';
import { CreateBarnDialog } from '@/features/barns/components/CreateBarnDialog';
import { EditBarnDialog } from '@/features/barns/components/EditBarnDialog';
import { useBarnFilters } from '@/features/barns/hooks/useBarnFilters';
import { useBarnMetrics } from '@/features/barns/hooks/useBarnMetrics';

/**
 * Barn Management page composing summary KPIs, multi-criteria filtering, grid/table views, and CRUD dialogs.
 */
export function BarnsPage() {
  const { can } = usePermissions();
  const canManageBarns = can(PERMISSIONS.MANAGE_DEVICES);

  const { filters, setFilter, clearFilters, activeFilterCount, viewMode, setViewMode } =
    useBarnFilters();

  const metrics = useBarnMetrics(filters);

  const [createOpen, setCreateOpen] = useState(false);
  const [editingBarn, setEditingBarn] = useState(null);

  if (metrics.isInitialLoading) {
    return (
      <div className="space-y-6">
        <BarnsHeader
          lastValidTimestamp={metrics.lastValidTimestamp}
          isRefreshing={metrics.isRefreshing}
          canManageBarns={canManageBarns}
          onRefresh={metrics.refetchAll}
          onCreateClick={() => setCreateOpen(true)}
        />
        <BarnSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <BarnsHeader
        lastValidTimestamp={metrics.lastValidTimestamp}
        isRefreshing={metrics.isRefreshing}
        canManageBarns={canManageBarns}
        onRefresh={metrics.refetchAll}
        onCreateClick={() => setCreateOpen(true)}
      />

      <BarnSummaryCards summary={metrics.summary} loading={metrics.isInitialLoading} />

      {(metrics.hasStaleData || metrics.hasPartialFailure) && (
        <StaleDataBanner
          lastValidAt={metrics.lastValidTimestamp}
          message={
            metrics.hasPartialFailure
              ? 'Một phần dữ liệu cảm biến hoặc thiết bị tạm thời không tải được; danh sách chuồng nuôi vẫn được hiển thị.'
              : 'Một số gateway hoặc cảm biến đang ngoại tuyến hoặc dữ liệu đã cũ.'
          }
          onRefresh={metrics.refetchAll}
        />
      )}

      <BarnFilters
        filters={filters}
        activeFilterCount={activeFilterCount}
        onFilterChange={setFilter}
        onClearFilters={clearFilters}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {viewMode === 'table' ? (
        <BarnTable
          items={metrics.filteredItems}
          loading={metrics.isInitialLoading}
          isError={metrics.isBarnsError}
          error={metrics.barnsError}
          hasActiveFilters={activeFilterCount > 0}
          canManageBarns={canManageBarns}
          onRetry={metrics.refetchAll}
          onClearFilters={clearFilters}
          onEditBarn={(barn) => setEditingBarn(barn)}
        />
      ) : (
        <BarnGrid
          items={metrics.filteredItems}
          hasActiveFilters={activeFilterCount > 0}
          canManageBarns={canManageBarns}
          isError={metrics.isBarnsError}
          onRetry={metrics.refetchAll}
          onClearFilters={clearFilters}
          onCreateClick={() => setCreateOpen(true)}
          onEditBarn={(barn) => setEditingBarn(barn)}
        />
      )}

      {canManageBarns && (
        <>
          <CreateBarnDialog
            open={createOpen}
            onOpenChange={setCreateOpen}
            farmId={metrics.selectedFarmId}
            existingBarns={metrics.barns}
            gateways={metrics.gateways}
          />
          <EditBarnDialog
            barn={editingBarn}
            open={Boolean(editingBarn)}
            onOpenChange={(open) => {
              if (!open) setEditingBarn(null);
            }}
            existingBarns={metrics.barns}
            gateways={metrics.gateways}
          />
        </>
      )}
    </div>
  );
}

export default BarnsPage;
