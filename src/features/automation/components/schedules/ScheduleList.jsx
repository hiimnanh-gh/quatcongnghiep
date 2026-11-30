import { useState } from 'react';
import { Clock, Edit, Plus, Trash2 } from 'lucide-react';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { ScheduleCalendar } from '@/features/automation/components/schedules/ScheduleCalendar';
import { ScheduleForm } from '@/features/automation/components/schedules/ScheduleForm';
import { formatScheduleDays } from '@/features/automation/utils/scheduleEvaluator';

/**
 * Schedule management view with weekly calendar, schedule cards, and editor modal.
 */
export function ScheduleList({
  scheduleItems = [],
  schedules = [],
  barns = [],
  fans = [],
  stages = [],
  timezone = 'Asia/Ho_Chi_Minh',
  canManage = false,
  isMutating = false,
  onSaveSchedule,
  onDeleteSchedule,
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-text-secondary text-sm">
          Lịch trình theo ngày/tuần (múi giờ {timezone}). Hành động thực tế vẫn tuân thủ bộ điều khiển.
        </p>
        {canManage && (
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditingSchedule(null);
              setFormOpen(true);
            }}
            leadingIcon={<Plus className="h-4 w-4" />}
          >
            Tạo lịch vận hành
          </Button>
        )}
      </div>

      <ScheduleCalendar scheduleItems={scheduleItems} timezone={timezone} />

      {scheduleItems.length === 0 ? (
        <EmptyState
          title="Chưa có lịch vận hành"
          description="Tạo lịch vận hành mô phỏng để lên khung giờ thông gió."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {scheduleItems.map(({ schedule, barn, stage, crossesMidnight }) => (
            <Card key={schedule.id} className="border-border-default gap-3 p-4">
              <CardHeader className="flex flex-row items-start justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-text-primary truncate text-sm font-semibold">{schedule.name}</p>
                  <p className="font-mono-tech text-text-muted text-xs">
                    {schedule.id} · {barn?.name || schedule.barnId}
                  </p>
                </div>
                <Switch
                  checked={Boolean(schedule.enabled)}
                  disabled={!canManage || isMutating}
                  onCheckedChange={(checked) =>
                    onSaveSchedule?.({ ...schedule, enabled: checked })
                  }
                  aria-label={`Bật/tắt lịch ${schedule.name}`}
                />
              </CardHeader>

              <CardContent className="space-y-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-tech inline-flex items-center gap-1 font-medium">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {schedule.startTime} – {schedule.endTime}
                  </span>
                  <Badge variant="neutral">{formatScheduleDays(schedule.daysOfWeek)}</Badge>
                  {crossesMidnight && <Badge variant="info">Xuyên nửa đêm</Badge>}
                </div>
                <p className="text-text-secondary">
                  Quạt: <span className="font-mono-tech">{schedule.targetFanIds.join(', ')}</span> ·{' '}
                  Tốc độ: <span className="font-mono-tech">{schedule.targetSpeed}%</span>
                  {stage ? ` · Cấp: ${stage.name}` : ''}
                </p>
              </CardContent>

              {canManage && (
                <CardFooter className="flex justify-end gap-1 pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingSchedule(schedule);
                      setFormOpen(true);
                    }}
                    leadingIcon={<Edit className="h-3.5 w-3.5" />}
                  >
                    Sửa
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onDeleteSchedule?.(schedule.id)}
                    leadingIcon={<Trash2 className="h-3.5 w-3.5" />}
                  >
                    Xóa
                  </Button>
                </CardFooter>
              )}
            </Card>
          ))}
        </div>
      )}

      <ScheduleForm
        open={formOpen}
        onOpenChange={setFormOpen}
        initialSchedule={editingSchedule}
        barns={barns}
        fans={fans}
        stages={stages}
        existingSchedules={schedules}
        timezone={timezone}
        isSubmitting={isMutating}
        onSubmit={async (payload) => {
          await onSaveSchedule?.(payload);
          setFormOpen(false);
        }}
      />
    </div>
  );
}
