import { DEVICE_STATUS } from '@/constants/deviceStatus';
import { REALTIME_EVENT_TYPE } from '@/schemas/realtimeEvent.schema';

export function stepAlertSimulation(repo, clock, timestamp) {
  const events = [];

  // Check simulated fan fault without duplicating an active alert for the same device
  const faultedFans = repo.fanTelemetry.filter(
    (t) => t.actualOperatingState === DEVICE_STATUS.FAULT
  );
  faultedFans.forEach((telemetry) => {
    const existingActive = repo.alerts.find(
      (a) =>
        a.deviceId === telemetry.fanId &&
        (a.status === 'active' || a.status === 'acknowledged')
    );
    if (existingActive) return;

    const fan = repo.fans.find((f) => f.id === telemetry.fanId);
    const nextIndex = repo.alerts.length + 1;
    const alert = {
      id: `ALT-${String(nextIndex).padStart(3, '0')}`,
      barnId: fan?.barnId || 'BARN-A',
      deviceId: telemetry.fanId,
      type: 'fan_fault',
      severity: 'critical',
      status: 'active',
      title: `Sự cố thiết bị ${fan?.name || telemetry.fanId}`,
      message: `Phát hiện lỗi mô phỏng (${telemetry.faultCode || 'FAULT'}) trên thiết bị ${telemetry.fanId}.`,
      metricValue: telemetry.motorTemperature ?? null,
      thresholdValue: 60,
      acknowledgedAt: null,
      acknowledgedBy: null,
      resolvedAt: null,
      createdAt: timestamp,
    };

    repo.alerts.unshift(alert);
    events.push({
      eventId: `EVT-ALT-${clock.nextSequence()}`,
      eventType: REALTIME_EVENT_TYPE.ALERT_CREATED,
      entityId: alert.id,
      timestamp,
      source: 'mock-simulation',
      sequence: clock.getSequence(),
      payload: alert,
    });
  });

  return events;
}
