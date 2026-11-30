import { LayoutGrid, PanelLeftClose, Table2 } from 'lucide-react';
import { ThemeSelector } from '@/components/common/theme/ThemeSelector';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useUiStore } from '@/stores/uiStore';
import { cn } from '@/utils/cnUtility';

export function AppearanceSettings() {
  const sidebarCollapsed = useUiStore((state) => state.sidebarCollapsed);
  const setSidebarCollapsed = useUiStore((state) => state.setSidebarCollapsed);
  const defaultViewMode = useUiStore((state) => state.defaultViewMode);
  const setDefaultViewMode = useUiStore((state) => state.setDefaultViewMode);
  const density = useUiStore((state) => state.density);
  const setDensity = useUiStore((state) => state.setDensity);

  return (
    <div className="space-y-6">
      <CardContainer
        title="Chủ đề giao diện"
        description="Chọn chế độ hiển thị Sáng, Tối hoặc tự động đồng bộ theo hệ điều hành."
      >
        <ThemeSelector />
      </CardContainer>

      <CardContainer
        title="Bố cục & Mật độ hiển thị"
        description="Các tùy chọn giao diện cá nhân được lưu trực tiếp trên trình duyệt của bạn."
      >
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--border-default)] p-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
                <PanelLeftClose className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
                <span>Thu gọn thanh điều hướng bên trái</span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Tối ưu không gian hiển thị biểu đồ SCADA và bảng dữ liệu trên màn hình lớn.
              </p>
            </div>
            <Switch
              checked={sidebarCollapsed}
              onCheckedChange={setSidebarCollapsed}
              aria-label="Thu gọn thanh điều hướng bên trái"
            />
          </div>

          <div className="space-y-2">
            <Label>Chế độ xem danh sách mặc định</Label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setDefaultViewMode('grid')}
                className={cn(
                  'flex items-center gap-3 rounded-[var(--radius-md)] border p-3.5 text-left transition-colors',
                  defaultViewMode === 'grid'
                    ? 'border-[var(--brand-primary)] bg-[var(--bg-muted)]'
                    : 'border-[var(--border-default)] hover:bg-[var(--bg-muted)]'
                )}
              >
                <LayoutGrid className="h-5 w-5 text-[var(--brand-primary)]" aria-hidden="true" />
                <div>
                  <div className="text-sm font-medium text-[var(--text-primary)]">Dạng lưới (Grid)</div>
                  <div className="text-xs text-[var(--text-muted)]">Thẻ trực quan cho chuồng & quạt</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDefaultViewMode('table')}
                className={cn(
                  'flex items-center gap-3 rounded-[var(--radius-md)] border p-3.5 text-left transition-colors',
                  defaultViewMode === 'table'
                    ? 'border-[var(--brand-primary)] bg-[var(--bg-muted)]'
                    : 'border-[var(--border-default)] hover:bg-[var(--bg-muted)]'
                )}
              >
                <Table2 className="h-5 w-5 text-[var(--brand-primary)]" aria-hidden="true" />
                <div>
                  <div className="text-sm font-medium text-[var(--text-primary)]">Dạng bảng (Table)</div>
                  <div className="text-xs text-[var(--text-muted)]">So sánh nhanh nhiều chỉ số</div>
                </div>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Mật độ hiển thị</Label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setDensity('comfortable')}
                className={cn(
                  'rounded-[var(--radius-md)] border p-3.5 text-left transition-colors',
                  density === 'comfortable'
                    ? 'border-[var(--brand-primary)] bg-[var(--bg-muted)]'
                    : 'border-[var(--border-default)] hover:bg-[var(--bg-muted)]'
                )}
              >
                <div className="text-sm font-medium text-[var(--text-primary)]">Thoải mái (Mặc định)</div>
                <div className="text-xs text-[var(--text-muted)]">Khoảng cách rộng rãi, dễ đọc</div>
              </button>

              <button
                type="button"
                onClick={() => setDensity('compact')}
                className={cn(
                  'rounded-[var(--radius-md)] border p-3.5 text-left transition-colors',
                  density === 'compact'
                    ? 'border-[var(--brand-primary)] bg-[var(--bg-muted)]'
                    : 'border-[var(--border-default)] hover:bg-[var(--bg-muted)]'
                )}
              >
                <div className="text-sm font-medium text-[var(--text-primary)]">Gọn nhẹ (Compact)</div>
                <div className="text-xs text-[var(--text-muted)]">Hiển thị nhiều hàng hơn trên màn hình</div>
              </button>
            </div>
          </div>
        </div>
      </CardContainer>
    </div>
  );
}
