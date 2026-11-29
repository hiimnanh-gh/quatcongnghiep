export const DAYS_OF_WEEK_VI = Object.freeze([
  { value: 1, short: 'T2', label: 'Thứ 2' },
  { value: 2, short: 'T3', label: 'Thứ 3' },
  { value: 3, short: 'T4', label: 'Thứ 4' },
  { value: 4, short: 'T5', label: 'Thứ 5' },
  { value: 5, short: 'T6', label: 'Thứ 6' },
  { value: 6, short: 'T7', label: 'Thứ 7' },
  { value: 0, short: 'CN', label: 'Chủ nhật' },
]);

/**
 * Parse "HH:MM" into minutes since 00:00 (0..1439).
 */
export function parseTimeToMinutes(timeStr) {
  if (typeof timeStr !== 'string') return null;
  const match = timeStr.match(/^(\d{2}):(\d{2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

/**
 * Return true when endTime is earlier than startTime (crosses midnight).
 */
export function doesScheduleCrossMidnight(startTime, endTime) {
  const startMin = parseTimeToMinutes(startTime);
  const endMin = parseTimeToMinutes(endTime);
  if (startMin === null || endMin === null) return false;
  return endMin < startMin;
}

/**
 * Check if a given HH:MM and dayOfWeek (0=Sun..6=Sat) falls inside a schedule window,
 * including schedules crossing midnight.
 */
export function isTimeInScheduleWindow(schedule, timeStr, dayOfWeek) {
  if (!schedule?.enabled) return false;
  const targetMin = parseTimeToMinutes(timeStr);
  const startMin = parseTimeToMinutes(schedule.startTime);
  const endMin = parseTimeToMinutes(schedule.endTime);
  if (targetMin === null || startMin === null || endMin === null) return false;

  const days = new Set(schedule.daysOfWeek || []);
  if (startMin === endMin) {
    return days.has(dayOfWeek);
  }

  if (endMin > startMin) {
    return days.has(dayOfWeek) && targetMin >= startMin && targetMin < endMin;
  }

  // Crosses midnight (e.g., 22:00 -> 05:00)
  if (targetMin >= startMin) {
    return days.has(dayOfWeek);
  }
  if (targetMin < endMin) {
    const prevDay = (dayOfWeek + 6) % 7;
    return days.has(prevDay);
  }
  return false;
}

/**
 * Convert a schedule into normalized intervals per day-of-week (0..6) in minutes [start, end)
 * so midnight-crossing schedules are split cleanly for overlap detection.
 */
function expandScheduleIntervals(schedule) {
  const startMin = parseTimeToMinutes(schedule.startTime);
  const endMin = parseTimeToMinutes(schedule.endTime);
  if (startMin === null || endMin === null) return [];

  const intervals = [];
  for (const day of schedule.daysOfWeek || []) {
    if (endMin > startMin) {
      intervals.push({ day, start: startMin, end: endMin });
    } else if (endMin < startMin) {
      intervals.push({ day, start: startMin, end: 1440 });
      intervals.push({ day: (day + 1) % 7, start: 0, end: endMin });
    } else {
      intervals.push({ day, start: 0, end: 1440 });
    }
  }
  return intervals;
}

/**
 * Determine whether two schedules overlap on any day/time window (handling midnight crossing).
 */
export function doSchedulesOverlap(scheduleA, scheduleB) {
  const intervalsA = expandScheduleIntervals(scheduleA);
  const intervalsB = expandScheduleIntervals(scheduleB);

  for (const a of intervalsA) {
    for (const b of intervalsB) {
      if (a.day !== b.day) continue;
      if (a.start < b.end && b.start < a.end) {
        return true;
      }
    }
  }
  return false;
}

export function formatScheduleDays(daysOfWeek = []) {
  if (daysOfWeek.length === 7) return 'Hàng ngày';
  return DAYS_OF_WEEK_VI.filter((d) => daysOfWeek.includes(d.value))
    .map((d) => d.short)
    .join(', ');
}
