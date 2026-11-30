import { useState } from 'react';
import { FlaskConical, Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { CardContainer } from '@/components/data-display/CardContainer';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { envConfig } from '@/config/envConfig';
import { useMockRepositoryStats } from '@/features/settings/hooks/useSettings';
import { useResetDemoData } from '@/features/settings/hooks/useUpdateSettings';
import { getSimulationEngine } from '@/mocks/simulation/simulationEngine';
import {
  SIMULATION_SCENARIO,
  SIMULATION_SCENARIO_LABELS,
} from '@/mocks/simulation/simulationScenarios';
import { useRealtimeStore } from '@/stores/realtimeStore';

const STAT_LABELS = [
  { key: 'farms', label: 'Trang trại' },
  { key: 'barns', label: 'Chuồng nuôi' },
  { key: 'fans', label: 'Quạt thông gió' },
  { key: 'sensors', label: 'Cảm biến' },
  { key: 'gateways', label: 'Gateway' },
  { key: 'alerts', label: 'Cảnh báo' },
  { key: 'users', label: 'Người dùng' },
  { key: 'auditLogs', label: 'Nhật ký hệ thống' },
];

const INTERVAL_OPTIONS = [
  { value: 1000, label: '1 giây' },
  { value: 2000, label: '2 giây' },
  { value: 4000, label: '4 giây (Mặc định)' },
  { value: 10000, label: '10 giây' },
  { value: 30000, label: '30 giây' },
];

const SELECT_CLASS =
  'h-10 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]';

export function SimulationSettings() {
  const isMockMode = envConfig.VITE_USE_MOCK_DATA;
  const { data: stats } = useMockRepositoryStats({ enabled: isMockMode });
  const resetDemoData = useResetDemoData();
  const simulation = useRealtimeStore((state) => state.simulation);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!isMockMode) {
    return null;
  }

  const engine = getSimulationEngine();
  const isRunning = simulation.status === 'running';
  const isPaused = simulation.status === 'paused';

  const handleToggleScenario = (scenarioId, checked) => {
    if (checked) {
      engine.triggerScenario(scenarioId);
    } else {
      engine.clearScenario(scenarioId);
    }
  };

  return (
    <CardContainer
      title="Môi trường mô phỏng (Demo Repository)"
      description="Điều khiển động cơ mô phỏng thời gian thực, kịch bản sự cố và khôi phục dữ liệu mẫu."
      actions={
        <Badge variant="info" className="gap-1">
          <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
          Chỉ khả dụng ở chế độ Demo
        </Badge>
      }
    >
      <div className="space-y-6">
        {/* Simulation Engine Controls */}
        <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-default)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                  Động cơ mô phỏng thời gian thực
                </h4>
                <Badge variant={isRunning ? 'success' : isPaused ? 'warning' : 'outline'}>
                  {isRunning ? 'Đang chạy' : isPaused ? 'Đang tạm dừng' : 'Chưa chạy'}
                </Badge>
              </div>
              <p className="mt-0.5 font-mono text-xs text-[var(--text-muted)]">
                Số nhịp đã chạy: {simulation.tickCount} • Chu kỳ: {simulation.intervalMs} ms
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!isRunning ? (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => (isPaused ? engine.resume() : engine.start())}
                >
                  <Play className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  {isPaused ? 'Tiếp tục' : 'Bắt đầu'}
                </Button>
              ) : (
                <Button type="button" size="sm" variant="outline" onClick={() => engine.pause()}>
                  <Pause className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  Tạm dừng
                </Button>
              )}

              <Button type="button" size="sm" variant="outline" onClick={() => engine.step()}>
                <StepForward className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                Chạy 1 bước
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border-default)] pt-3">
            <Label htmlFor="sim-interval-select" className="text-xs text-[var(--text-secondary)]">
              Chu kỳ cập nhật mô phỏng:
            </Label>
            <select
              id="sim-interval-select"
              className={SELECT_CLASS}
              value={simulation.intervalMs}
              onChange={(event) => engine.setIntervalMs(Number(event.target.value))}
            >
              {INTERVAL_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Simulation Scenarios */}
        <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-default)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                Kịch bản mô phỏng sự cố & kiểm thử
              </h4>
              <p className="text-xs text-[var(--text-muted)]">
                Các kịch bản này chỉ tác động lên dữ liệu mô phỏng trên trình duyệt, không ảnh hưởng API thật hay thiết bị vật lý.
              </p>
            </div>
            {simulation.activeScenarios.length > 0 ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => engine.clearAllScenarios()}
              >
                Tắt tất cả kịch bản
              </Button>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {Object.values(SIMULATION_SCENARIO).map((scenarioId) => {
              const active = simulation.activeScenarios.includes(scenarioId);
              return (
                <div
                  key={scenarioId}
                  className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-muted)] px-3 py-2.5"
                >
                  <span className="text-xs font-medium text-[var(--text-primary)]">
                    {SIMULATION_SCENARIO_LABELS[scenarioId]}
                  </span>
                  <Switch
                    checked={active}
                    onCheckedChange={(checked) => handleToggleScenario(scenarioId, checked)}
                    aria-label={SIMULATION_SCENARIO_LABELS[scenarioId]}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Repository Stats */}
        {stats ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {STAT_LABELS.map((item) => (
              <div
                key={item.key}
                className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-muted)] p-3"
              >
                <div className="text-xs text-[var(--text-muted)]">{item.label}</div>
                <div className="mt-1 font-mono text-lg font-semibold text-[var(--text-primary)]">
                  {stats[item.key] ?? 0}
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {/* Reset Demo Data */}
        <div className="flex flex-col justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--status-warning)]/40 bg-[var(--status-warning-bg)] p-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">
              Khôi phục dữ liệu mô phỏng mặc định
            </h4>
            <p className="text-xs text-[var(--text-secondary)]">
              Đưa toàn bộ trang trại, thiết bị, người dùng, cảnh báo và cài đặt về trạng thái khởi tạo ban đầu và làm mới bộ nhớ đệm.
            </p>
          </div>
          <Button
            type="button"
            variant="destructive"
            onClick={() => setConfirmOpen(true)}
            isLoading={resetDemoData.isPending}
          >
            <RotateCcw className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Khôi phục dữ liệu mẫu
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Khôi phục toàn bộ dữ liệu mẫu?"
        description="Mọi thay đổi hiện tại đối với người dùng demo, cấu hình thiết bị, ngưỡng cảnh báo và cài đặt hệ thống sẽ được đặt lại về mặc định."
        confirmLabel="Khôi phục ngay"
        variant="destructive"
        isLoading={resetDemoData.isPending}
        onConfirm={() => {
          resetDemoData.mutate(undefined, {
            onSuccess: () => {
              engine.reset();
              setConfirmOpen(false);
            },
          });
        }}
      />
    </CardContainer>
  );
}
