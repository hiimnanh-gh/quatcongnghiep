import { Calendar } from 'lucide-react';
import { CardContainer } from '@/components/data-display/CardContainer';
import { Badge } from '@/components/ui/badge';
import { DAYS_OF_WEEK_VI } from '@/features/automation/utils/scheduleEvaluator';

/**
 * Compact weekly timetable showing scheduled ventilation windows by day of week.
 */
export function ScheduleCalendar({ scheduleItems = [], timezone = 'Asia/Ho_Chi_Minh' }) {
  return (
    <CardContainer
      title="Thời khóa biểu vận hành tuần (Mô phỏng)"
      description={`Múi giờ hiển thị: ${timezone} · Hỗ trợ lịch chạy xuyên qua nửa đêm`}
      icon={<Calendar className="h-4 w-4" />}
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-7">
        {DAYS_OF_WEEK_VI.map((day) => {
          const dayItems = scheduleItems.filter(
            ({ schedule }) => schedule.enabled && schedule.daysOfWeek.includes(day.value)
          );
          return (
            <div
              key={day.value}
              className="border-border-default bg-bg-muted/20 flex flex-col gap-2 rounded-[var(--radius-md)] border p-2.5"
            >
              <p className="text-text-primary border-border-default border-b pb-1 text-xs font-semibold">
                {day.label}
              </p>
              {dayItems.length === 0 ? (
                <p className="text-text-muted text-[11px]">Không có lịch</p>
              ) : (
                <div className="space-y-1.5">
                  {dayItems.map(({ schedule, barn, crossesMidnight }) => (
                    <div
                      key={schedule.id}
                      className="border-border-default bg-bg-surface rounded-[var(--radius-sm)] border p-1.5 text-[11px]"
                    >
                      <p className="text-text-primary truncate font-medium">{schedule.name}</p>
                      <p className="font-mono-tech text-text-secondary">
                        {schedule.startTime}–{schedule.endTime}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1">
                        <Badge variant="neutral" className="px-1 py-0 text-[10px]">
                          {barn?.name || schedule.barnId}
                        </Badge>
                        {crossesMidnight && (
                          <Badge variant="info" className="px-1 py-0 text-[10px]">
                            Qua đêm
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </CardContainer>
  );
}
