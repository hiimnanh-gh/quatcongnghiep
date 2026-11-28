import { formatDate, formatDateTime, formatRelativeTime, formatTime } from '@/utils/formatDateTime';
import { formatDuration } from '@/utils/formatDuration';
import { formatMeasurement } from '@/utils/formatMeasurement';
import { formatCompactNumber, formatNumber, formatPercent } from '@/utils/formatNumber';

describe('Shared formatting utilities', () => {
  it('formats Vietnamese numbers and handles zero and invalid inputs safely', () => {
    expect(formatNumber(0)).toBe('0');
    expect(formatNumber(1450.5, { precision: 1 })).toBe('1.450,5');
    expect(formatNumber(null)).toBe('—');
    expect(formatNumber(undefined)).toBe('—');
    expect(formatNumber(Number.NaN)).toBe('—');
    expect(formatPercent(72)).toBe('72%');
    expect(formatCompactNumber(1200)).toBeTruthy();
  });

  it('formats measurements while keeping zero distinct from unavailable values', () => {
    expect(formatMeasurement(0, 'RPM').displayText).toBe('0 RPM');
    expect(formatMeasurement(29.5, '°C', { precision: 1 }).displayText).toBe('29,5 °C');
    expect(formatMeasurement(null, '°C')).toEqual({
      formattedValue: '—',
      unit: '',
      isUnavailable: true,
      displayText: '—',
    });
    expect(formatMeasurement(undefined, '%', { unavailableLabel: 'N/A' }).displayText).toBe('N/A');
  });

  it('formats duration in seconds into Vietnamese units', () => {
    expect(formatDuration(0)).toBe('0 giây');
    expect(formatDuration(45)).toBe('45 giây');
    expect(formatDuration(3725)).toBe('1 giờ 2 phút 5 giây');
    expect(formatDuration(90000)).toBe('1 ngày 1 giờ');
    expect(formatDuration(-5)).toBe('—');
    expect(formatDuration(null)).toBe('—');
  });

  it('formats Vietnamese dates, times, and relative timestamps safely', () => {
    const iso = '2026-11-29T10:35:00+07:00';
    expect(formatDate(iso, { timeZone: 'Asia/Ho_Chi_Minh' })).toBe('29/11/2026');
    expect(formatTime(iso, { timeZone: 'Asia/Ho_Chi_Minh' })).toBe('10:35');
    expect(formatDateTime(iso, { timeZone: 'Asia/Ho_Chi_Minh' })).toBe('10:35 29/11/2026');

    expect(formatDate(null)).toBe('Chưa có dữ liệu');
    expect(formatDate('invalid-date')).toBe('Chưa có dữ liệu');

    const now = new Date('2026-11-29T10:37:00+07:00').getTime();
    expect(formatRelativeTime(iso, { now })).toBe('Cập nhật 2 phút trước');
    expect(formatRelativeTime('2026-11-29T10:36:50+07:00', { now })).toBe('Vừa cập nhật');
  });
});
