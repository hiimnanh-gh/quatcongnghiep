import { ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { DonutChart } from '@/components/charts/DonutChart';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Button } from '@/components/ui/button';
import { formatNumber } from '@/utils/formatNumber';

/**
 * Compact mutually-exclusive fan status distribution with navigation to /fans.
 */
export function FanStatusOverview({ fanDistribution, loading = false, isError = false, onRetry }) {
  const navigate = useNavigate();

  if (isError) {
    return (
      <ErrorState
        title="Không thể tải trạng thái quạt"
        description="Dữ liệu phân bổ trạng thái quạt tạm thời gián đoạn."
        onRetry={onRetry}
      />
    );
  }

  const { total = 0, categories = [], allCategories = [] } = fanDistribution || {};

  return (
    <div className="flex h-full flex-col gap-3">
      <DonutChart
        title="Phân bổ trạng thái quạt"
        description={`Tổng số quạt: ${formatNumber(total, { precision: 0 })} (ưu tiên trạng thái kết nối khi ngoại tuyến)`}
        data={categories}
        unit="quạt"
        loading={loading}
        height={220}
        actions={
          <Button asChild variant="ghost" size="sm">
            <Link to={ROUTE_PATHS.FANS} className="inline-flex items-center gap-1">
              <span>Xem quạt</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      {!loading && allCategories.length > 0 && (
        <div className="border-border-default bg-bg-surface grid grid-cols-2 gap-2 rounded-[var(--radius-lg)] border p-3 shadow-[var(--shadow-sm)]">
          {allCategories.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => navigate(`${ROUTE_PATHS.FANS}?${item.filterParams}`)}
              className="hover:bg-bg-muted transition-interactive flex items-center justify-between gap-2 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-left text-xs"
            >
              <span className="text-text-secondary flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <span className="truncate">{item.name}</span>
              </span>
              <span className="font-mono-tech text-text-primary shrink-0 font-semibold">
                {formatNumber(item.value, { precision: 0 })}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
