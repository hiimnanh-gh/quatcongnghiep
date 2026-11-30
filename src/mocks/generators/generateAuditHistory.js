import { createSeededRandom } from '@/mocks/generators/seededRandom';

const SAMPLE_ACTIONS = [
  { action: 'SET_SPEED', targetType: 'fan', summary: 'Điều chỉnh tốc độ quạt theo kịch bản mẫu.' },
  { action: 'START', targetType: 'fan', summary: 'Khởi động quạt thông gió mẫu.' },
  { action: 'ACKNOWLEDGE_ALERT', targetType: 'alert', summary: 'Xác nhận tiếp nhận cảnh báo mẫu.' },
];

/**
 * Generate deterministic audit log entries.
 */
export function generateAuditHistory({
  count = 15,
  seed = 4096,
  endTimeMs = Date.parse('2026-11-29T05:00:00+07:00'),
} = {}) {
  const rand = createSeededRandom(seed);
  const entries = [];

  for (let i = 0; i < count; i += 1) {
    const template = SAMPLE_ACTIONS[Math.floor(rand() * SAMPLE_ACTIONS.length)];
    const timestamp = new Date(endTimeMs - i * 45 * 60 * 1000).toISOString();
    entries.push({
      id: `LOG-GEN-${String(i + 1).padStart(3, '0')}`,
      actorId: 'USR-002',
      actorName: 'Trần Minh Vận Hành',
      action: template.action,
      targetType: template.targetType,
      targetId: template.targetType === 'fan' ? 'FAN-A01' : 'ALT-001',
      summary: template.summary,
      timestamp,
    });
  }

  return entries;
}
