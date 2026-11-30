import { Copy, Edit, Trash2 } from 'lucide-react';
import { LastUpdated } from '@/components/common/LastUpdated';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import {
  formatRuleActionSummary,
  formatRuleConditionSummary,
} from '@/features/automation/utils/ruleValidator';

/**
 * Compact automation rule card distinguishing enabled status from active trigger state.
 */
export function RuleCard({
  rule,
  barn,
  stages = [],
  conflicts = [],
  canManage = false,
  isMutating = false,
  onToggle,
  onEdit,
  onDuplicate,
  onDelete,
}) {
  const hasBlockingConflict = conflicts.some((c) => c.severity === 'blocking');

  return (
    <Card className="border-border-default gap-3 p-4">
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="min-w-0 space-y-0.5">
          <p className="text-text-primary truncate text-sm font-semibold">{rule.name}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono-tech text-text-muted">{rule.id}</span>
            <span className="text-text-secondary">{barn?.name || rule.barnId}</span>
            <Badge variant="neutral" className="px-1.5 py-0.5 text-[10px]">
              Ưu tiên: {rule.priority ?? 50}
            </Badge>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Switch
            checked={Boolean(rule.enabled)}
            disabled={!canManage || isMutating || (!rule.enabled && hasBlockingConflict)}
            onCheckedChange={(checked) => onToggle?.(rule, checked)}
            aria-label={`Bật/tắt quy tắc ${rule.name}`}
          />
        </div>
      </CardHeader>

      <CardContent className="space-y-2.5 text-xs">
        <div className="border-border-default bg-bg-muted/30 space-y-1 rounded-[var(--radius-md)] border p-2.5">
          <p>
            <span className="text-brand-primary font-semibold">NẾU:</span>{' '}
            <span className="text-text-primary">{formatRuleConditionSummary(rule)}</span>
          </p>
          <p>
            <span className="text-[var(--status-running-fg)] font-semibold">THÌ:</span>{' '}
            <span className="text-text-primary">{formatRuleActionSummary(rule, stages)}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant={rule.enabled ? 'success' : 'neutral'} className="px-2 py-0.5 text-[11px]">
            {rule.enabled ? 'Đang bật (chờ điều kiện)' : rule.isDraft ? 'Bản nháp' : 'Đang tắt'}
          </Badge>
          <Badge
            variant={hasBlockingConflict ? 'destructive' : 'success'}
            className="px-2 py-0.5 text-[11px]"
          >
            {hasBlockingConflict ? 'Có lỗi chặn kích hoạt' : 'Hợp lệ'}
          </Badge>
          <span className="text-text-muted">Hysteresis: {rule.hysteresis} {rule.unit}</span>
        </div>

        {hasBlockingConflict && (
          <p className="text-[var(--status-fault-fg)] text-[11px]">
            {conflicts.find((c) => c.severity === 'blocking')?.message}
          </p>
        )}
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-2 pt-2">
        <LastUpdated timestamp={rule.lastExecutedAt} label="Thực thi cuối" />
        {canManage && (
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onEdit?.(rule)}
              leadingIcon={<Edit className="h-3.5 w-3.5" />}
            >
              Sửa
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onDuplicate?.(rule)}
              leadingIcon={<Copy className="h-3.5 w-3.5" />}
            >
              Nhân bản
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onDelete?.(rule)}
              leadingIcon={<Trash2 className="h-3.5 w-3.5" />}
            >
              Xóa
            </Button>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
