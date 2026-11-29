import { CheckCircle2, HelpCircle, ShieldAlert } from 'lucide-react';
import { CardContainer } from '@/components/data-display/CardContainer';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Badge } from '@/components/ui/badge';

/**
 * Dry-run evaluation summary showing matched rules, proposed actions, and blocked reasons.
 */
export function SimulationResult({ result }) {
  const evaluations = result?.evaluations || [];

  return (
    <CardContainer
      title="Kết quả đánh giá quy tắc (Chỉ xem trước)"
      description="Phân tách quy tắc thỏa mãn điều kiện, hành động đề xuất và lý do bị chặn an toàn."
    >
      {evaluations.length === 0 ? (
        <EmptyState
          title="Không có quy tắc nào trong chuồng"
          description="Tạo hoặc chọn chuồng có quy tắc để kiểm thử."
        />
      ) : (
        <div className="space-y-3">
          {evaluations.map((ev) => {
            const BadgeIcon = ev.isTriggered
              ? CheckCircle2
              : ev.conditionState === 'unknown' || ev.isBlocked
                ? ShieldAlert
                : HelpCircle;

            return (
              <div
                key={ev.ruleId}
                className="border-border-default bg-bg-muted/20 space-y-2 rounded-[var(--radius-md)] border p-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-text-primary font-semibold">{ev.ruleName}</p>
                    <p className="font-mono-tech text-text-muted text-[11px]">
                      {ev.ruleId} · Ưu tiên {ev.priority}
                    </p>
                  </div>

                  <Badge
                    variant={
                      ev.isTriggered
                        ? 'success'
                        : ev.isBlocked || ev.conditionState === 'unknown'
                          ? 'destructive'
                          : 'neutral'
                    }
                    className="gap-1 px-2 py-0.5 text-[11px]"
                  >
                    <BadgeIcon className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {ev.isTriggered
                        ? 'Kích hoạt đề xuất'
                        : ev.conditionState === 'unknown'
                          ? 'Không xác định (Chặn)'
                          : ev.isBlocked
                            ? 'Bị chặn'
                            : 'Chưa đạt điều kiện'}
                    </span>
                  </Badge>
                </div>

                {ev.proposedAction && (
                  <p className="text-[var(--status-running-fg)]">
                    Hành động đề xuất: <strong>{ev.proposedAction}</strong>
                  </p>
                )}

                {ev.blockReasons.length > 0 && (
                  <ul className="text-[var(--status-fault-fg)] list-disc space-y-0.5 pl-4">
                    {ev.blockReasons.map((reason, idx) => (
                      <li key={idx}>{reason}</li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </CardContainer>
  );
}
