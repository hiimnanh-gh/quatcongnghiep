import { Clock } from 'lucide-react';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Badge } from '@/components/ui/badge';

/**
 * Deterministic timeline demonstration of activation delay, hysteresis,
 * missing sensor hold, and release transitions.
 */
export function SimulationTimeline({ timeline = [], rule }) {
  if (!rule || timeline.length === 0) return null;

  return (
    <CardContainer
      title={`Dòng thời gian mô phỏng tất định — ${rule.name}`}
      description="Minh họa trễ kích hoạt, vùng trễ hysteresis, giữ nguyên trạng thái khi thiếu dữ liệu và nhả ngưỡng."
      icon={<Clock className="h-4 w-4" />}
    >
      <ol className="space-y-2.5">
        {timeline.map((step) => (
          <li
            key={step.stepIndex}
            className="border-border-default bg-bg-muted/20 flex flex-col gap-1.5 rounded-[var(--radius-md)] border p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-0.5">
              <p className="text-text-primary font-semibold">
                Bước {step.stepIndex}: {step.label}
              </p>
              <p className="text-text-secondary">
                {step.validationMessages[0] ||
                  step.blockReasons[0] ||
                  (step.isTriggered
                    ? `Đề xuất: ${step.proposedAction}`
                    : 'Không kích hoạt hành động.')}
              </p>
            </div>
            <Badge
              variant={
                step.isTriggered
                  ? 'success'
                  : step.conditionState === 'unknown'
                    ? 'warning'
                    : 'neutral'
              }
              className="shrink-0 self-start text-[11px] sm:self-center"
            >
              {step.isTriggered
                ? 'Đang kích hoạt'
                : step.conditionState === 'unknown'
                  ? 'Giữ nguyên (Unknown)'
                  : 'Chờ / Ngắt'}
            </Badge>
          </li>
        ))}
      </ol>
    </CardContainer>
  );
}
