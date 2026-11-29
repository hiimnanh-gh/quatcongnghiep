import { Edit, Layers } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';

/**
 * Card displaying a configured ventilation stage with temperature band, assigned fans, and policy status.
 */
export function VentilationStageCard({
  item,
  barn,
  canManage = false,
  onEdit,
}) {
  const { stage, validation } = item;

  return (
    <Card className="border-border-default gap-3 p-4">
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2">
            <Layers className="text-brand-primary h-4 w-4 shrink-0" aria-hidden="true" />
            <p className="text-text-primary truncate text-sm font-semibold">{stage.name}</p>
          </div>
          <p className="font-mono-tech text-text-muted text-xs">
            {stage.id} · {barn?.name || stage.barnId} · Cấp {stage.stageNumber}
          </p>
        </div>

        <Badge variant={validation.isValid ? 'success' : 'destructive'} className="text-[11px]">
          {validation.isValid ? 'Đạt chính sách' : 'Vi phạm chính sách'}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-2 text-xs">
        {stage.description && <p className="text-text-secondary">{stage.description}</p>}

        <div className="border-border-default bg-bg-muted/30 grid grid-cols-2 gap-2 rounded-[var(--radius-md)] border p-2.5">
          <div>
            <span className="text-text-muted">Dải kích hoạt:</span>{' '}
            <strong className="font-mono-tech">
              {stage.minTemperature}–{stage.maxTemperature} °C
            </strong>
          </div>
          <div>
            <span className="text-text-muted">Tốc độ yêu cầu:</span>{' '}
            <strong className="font-mono-tech">{stage.targetSpeed}%</strong>
          </div>
          <div>
            <span className="text-text-muted">Quạt hoạt động:</span>{' '}
            <strong className="font-mono-tech">{stage.activeFanIds.join(', ')}</strong>
          </div>
          <div>
            <span className="text-text-muted">Thông gió tối thiểu:</span>{' '}
            <strong className="font-mono-tech">
              {validation.policy ? `≥ ${validation.policy.minRunningFans} quạt` : 'Chưa có'}
            </strong>
          </div>
        </div>

        {validation.errors.length > 0 && (
          <p className="text-[var(--status-fault-fg)]">{validation.errors[0]}</p>
        )}
        {validation.warnings.length > 0 && (
          <p className="text-[var(--status-warning-fg)]">{validation.warnings[0]}</p>
        )}
      </CardContent>

      {canManage && (
        <CardFooter className="flex justify-end pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onEdit?.(stage)}
            leadingIcon={<Edit className="h-3.5 w-3.5" />}
          >
            Chỉnh sửa cấp độ
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
