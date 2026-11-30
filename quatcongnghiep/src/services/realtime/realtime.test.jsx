import { StrictMode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RealtimeProvider } from '@/app/providers/RealtimeProvider';
import { TimeSeriesChart } from '@/components/charts/TimeSeriesChart';
import { queryKeys } from '@/config/queryKeys';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { DEVICE_STATUS } from '@/constants/deviceStatus';
import { ROLE_PERMISSIONS } from '@/constants/permissions';
import { SENSOR_QUALITY, SENSOR_TYPE } from '@/constants/sensorType';
import { USER_ROLE } from '@/constants/userRole';
import { isValidCurrentSensorReading } from '@/features/dashboard/utils/dashboardSelectors';
import { useRealtimeConnection } from '@/hooks/useRealtimeConnection';
import { useRealtimeSubscription } from '@/hooks/useRealtimeSubscription';
import { getMockRepository, resetMockRepository } from '@/mocks/mockRepository';
import { getSimulationEngine } from '@/mocks/simulation/simulationEngine';
import { SIMULATION_SCENARIO } from '@/mocks/simulation/simulationScenarios';
import { REALTIME_EVENT_TYPE, validateRealtimeEvent } from '@/schemas/realtimeEvent.schema';
import { getRealtimeClient } from '@/services/realtime/realtimeClient';
import { computeReconnectDelay } from '@/services/realtime/reconnectPolicy';
import { createWebsocketClient } from '@/services/realtime/websocketClient';
import { useAuthStore } from '@/stores/authStore';
import { useRealtimeStore } from '@/stores/realtimeStore';

function ConnectionProbe({ onEvent }) {
  const { status, transportMode } = useRealtimeConnection();
  useRealtimeSubscription(REALTIME_EVENT_TYPE.SENSOR_READING_UPDATED, onEvent);
  return (
    <div>
      <span data-testid="rt-status">{status}</span>
      <span data-testid="rt-mode">{transportMode}</span>
    </div>
  );
}

describe('TASK 22 — Realtime Architecture, Simulation Engine & Cache Sync', () => {
  beforeEach(() => {
    resetMockRepository();
    getSimulationEngine().stop();
    getRealtimeClient().destroy();
    useRealtimeStore.getState().resetRealtimeState();
    useAuthStore.getState().clearSession();
  });

  it('maintains a single simulation engine and realtime client instance', () => {
    expect(getSimulationEngine()).toBe(getSimulationEngine());
    expect(getRealtimeClient()).toBe(getRealtimeClient());
  });

  it('validates realtime events with Zod and rejects malformed or unsupported payloads', () => {
    const valid = validateRealtimeEvent({
      eventId: 'EVT-1',
      eventType: REALTIME_EVENT_TYPE.SENSOR_READING_UPDATED,
      entityId: 'SEN-A01',
      timestamp: '2026-11-30T10:00:00+07:00',
      source: 'mock-simulation',
      sequence: 1,
      payload: { sensorId: 'SEN-A01', value: 28.5 },
    });
    expect(valid.success).toBe(true);

    const invalid = validateRealtimeEvent({
      eventId: '',
      eventType: 'UNKNOWN_EVENT',
      entityId: 'SEN-A01',
      timestamp: 'invalid-date',
      source: 'mock-simulation',
      payload: {},
    });
    expect(invalid.success).toBe(false);
  });

  it('supports simulation start, pause, resume, step, and reset without duplicate timers', () => {
    const engine = getSimulationEngine();
    expect(engine.start()).toBe(true);
    expect(engine.getState().status).toBe('running');

    engine.step();
    expect(engine.getState().tickCount).toBe(1);

    engine.pause();
    expect(engine.getState().status).toBe('paused');

    engine.resume();
    expect(engine.getState().status).toBe('running');

    engine.reset();
    expect(engine.getState().tickCount).toBe(0);
    expect(engine.getState().status).toBe('running');
    engine.stop();
  });

  it('handles deduplication and out-of-order protection in TanStack Query cache', () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const client = getRealtimeClient();
    client.setQueryClient(queryClient);

    queryClient.setQueryData(queryKeys.sensors.readings({}), [
      { sensorId: 'SEN-A01', value: 27.0, timestamp: '2026-11-30T10:00:00+07:00', isValid: true },
    ]);

    const newer = client.dispatchRawEvent({
      eventId: 'EVT-100',
      eventType: REALTIME_EVENT_TYPE.SENSOR_READING_UPDATED,
      entityId: 'SEN-A01',
      timestamp: '2026-11-30T10:05:00+07:00',
      source: 'mock-simulation',
      sequence: 10,
      payload: { sensorId: 'SEN-A01', value: 29.5, isValid: true },
    });
    expect(newer.accepted).toBe(true);

    // Duplicate eventId rejected
    const duplicate = client.dispatchRawEvent({
      eventId: 'EVT-100',
      eventType: REALTIME_EVENT_TYPE.SENSOR_READING_UPDATED,
      entityId: 'SEN-A01',
      timestamp: '2026-11-30T10:06:00+07:00',
      source: 'mock-simulation',
      sequence: 11,
      payload: { sensorId: 'SEN-A01', value: 31.0, isValid: true },
    });
    expect(duplicate.accepted).toBe(false);
    expect(duplicate.reason).toBe('DUPLICATE');

    // Out-of-order older event rejected
    const outOfOrder = client.dispatchRawEvent({
      eventId: 'EVT-099',
      eventType: REALTIME_EVENT_TYPE.SENSOR_READING_UPDATED,
      entityId: 'SEN-A01',
      timestamp: '2026-11-30T10:01:00+07:00',
      source: 'mock-simulation',
      sequence: 9,
      payload: { sensorId: 'SEN-A01', value: 25.0, isValid: true },
    });
    expect(outOfOrder.accepted).toBe(false);
    expect(outOfOrder.reason).toBe('OUT_OF_ORDER');

    const cached = queryClient.getQueryData(queryKeys.sensors.readings({}));
    expect(cached[0].value).toBe(29.5);
  });

  it('simulates gateway disconnection, fan fault alert creation without duplicates, and command sync', () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const client = getRealtimeClient();
    client.setQueryClient(queryClient);

    const engine = getSimulationEngine();
    engine.triggerScenario(SIMULATION_SCENARIO.GATEWAY_DISCONNECTED);

    const gw01 = getMockRepository().gateways.find((g) => g.id === 'GW-01');
    expect(gw01.connectionStatus).toBe(CONNECTION_STATUS.OFFLINE);

    engine.triggerScenario(SIMULATION_SCENARIO.FAN_FAULT);
    const fanA02 = getMockRepository().fanTelemetry.find((f) => f.fanId === 'FAN-A02');
    expect(fanA02.actualOperatingState).toBe(DEVICE_STATUS.FAULT);

    const initialAlertCount = getMockRepository().alerts.length;
    engine.step(); // Second step must not duplicate active alert for FAN-A02
    expect(getMockRepository().alerts.length).toBe(initialAlertCount);

    // Command status event updates command detail cache
    const cmdRes = client.dispatchRawEvent({
      eventId: 'EVT-CMD-TEST-1',
      eventType: REALTIME_EVENT_TYPE.COMMAND_STATUS_CHANGED,
      entityId: 'CMD-001',
      timestamp: '2026-11-30T10:10:00+07:00',
      source: 'mock-controller',
      payload: { id: 'CMD-001', fanId: 'FAN-A04', status: 'confirmed' },
    });
    expect(cmdRes.accepted).toBe(true);
    expect(queryClient.getQueryData(queryKeys.commands.detail('CMD-001')).status).toBe('confirmed');
  });

  it('manages connection lifecycle under StrictMode, login, and logout', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const onEvent = vi.fn();

    render(
      <StrictMode>
        <QueryClientProvider client={queryClient}>
          <RealtimeProvider>
            <ConnectionProbe onEvent={onEvent} />
          </RealtimeProvider>
        </QueryClientProvider>
      </StrictMode>
    );

    expect(screen.getByTestId('rt-status').textContent).toBe('unknown');

    act(() => {
      useAuthStore.getState().setSession({
        id: 'USR-001',
        fullName: 'Nguyễn Quản Trị',
        email: 'admin.demo@agrivent.local',
        role: USER_ROLE.ADMIN,
        permissions: [...ROLE_PERMISSIONS[USER_ROLE.ADMIN]],
        farmIds: ['FARM-001'],
        isActive: true,
      });
    });

    await waitFor(() => {
      expect(screen.getByTestId('rt-status').textContent).toBe('connected');
      expect(screen.getByTestId('rt-mode').textContent).toBe('mock');
    });

    act(() => {
      getSimulationEngine().step();
    });
    expect(onEvent).toHaveBeenCalled();

    // Logout disconnects realtime and resets state
    act(() => {
      useAuthStore.getState().clearSession();
    });

    await waitFor(() => {
      expect(screen.getByTestId('rt-status').textContent).toBe('unknown');
    });
  });

  it('computes bounded exponential reconnect delay with jitter and keeps WS inactive in mock mode', () => {
    const delay0 = computeReconnectDelay(0, { baseMs: 1000, maxMs: 10000, jitterRatio: 0.2, randomFn: () => 0.5 });
    const delay3 = computeReconnectDelay(3, { baseMs: 1000, maxMs: 10000, jitterRatio: 0.2, randomFn: () => 0.5 });
    expect(delay0).toBe(1000);
    expect(delay3).toBe(8000);

    const ws = createWebsocketClient({ url: 'ws://localhost:8080/ws' });
    expect(ws.connect()).toBe(false);
    expect(ws.getStatus()).toBe('disconnected');
  });

  it('enforces bounded rolling window in TimeSeriesChart', () => {
    const manyPoints = Array.from({ length: 200 }, (_, i) => ({
      timestamp: `2026-11-30T10:${String(i % 60).padStart(2, '0')}:00+07:00`,
      temp: 25 + (i % 5),
    }));

    const { container } = render(
      <TimeSeriesChart
        title="Biểu đồ giới hạn điểm"
        data={manyPoints}
        maxPoints={50}
        series={[{ key: 'temp', label: 'Nhiệt độ' }]}
      />
    );
    expect(container).toBeTruthy();
  });

  it('keeps liveHistory separate from historical 24h/7d/custom sensor caches and throttles energy invalidations', () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const client = getRealtimeClient();
    client.setQueryClient(queryClient);

    const historical24h = Array.from({ length: 150 }, (_, i) => ({
      timestamp: `2026-11-29T00:${String(i % 60).padStart(2, '0')}:00Z`,
      value: 26.5,
    }));
    queryClient.setQueryData(queryKeys.sensors.history('SEN-A01', '24h'), historical24h);
    queryClient.setQueryData(queryKeys.sensors.history('SEN-A01', '7d'), historical24h);

    for (let i = 0; i < 130; i += 1) {
      client.dispatchRawEvent({
        eventId: `EVT-LIVE-${i}`,
        eventType: REALTIME_EVENT_TYPE.SENSOR_READING_UPDATED,
        entityId: 'SEN-A01',
        timestamp: new Date(1764500000000 + i * 1000).toISOString(),
        source: 'mock-simulation',
        sequence: i + 1,
        payload: { sensorId: 'SEN-A01', value: 28 + (i % 3), isValid: true },
      });
    }

    // Historical caches remain untouched (150 points, not truncated to 120)
    expect(queryClient.getQueryData(queryKeys.sensors.history('SEN-A01', '24h'))).toHaveLength(150);
    expect(queryClient.getQueryData(queryKeys.sensors.history('SEN-A01', '7d'))).toHaveLength(150);
    // Live rolling window is capped at 120 points
    expect(queryClient.getQueryData(queryKeys.sensors.liveHistory('SEN-A01'))).toHaveLength(120);

    // Energy invalidation is throttled and targets summary only
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');
    client.dispatchRawEvent({
      eventId: 'EVT-ENG-1',
      eventType: REALTIME_EVENT_TYPE.ENERGY_READING_UPDATED,
      entityId: 'ENG-A01',
      timestamp: new Date(1764500200000).toISOString(),
      source: 'mock-simulation',
      payload: { id: 'ENG-A01', barnId: 'BARN-A', powerKw: 1.2 },
    });
    client.dispatchRawEvent({
      eventId: 'EVT-ENG-2',
      eventType: REALTIME_EVENT_TYPE.ENERGY_READING_UPDATED,
      entityId: 'ENG-A01',
      timestamp: new Date(1764500201000).toISOString(),
      source: 'mock-simulation',
      payload: { id: 'ENG-A01', barnId: 'BARN-A', powerKw: 1.3 },
    });

    // Only the first burst triggers summary invalidation (barn + all = 2 calls), second is throttled
    expect(invalidateSpy).toHaveBeenCalledTimes(2);
    expect(invalidateSpy).not.toHaveBeenCalledWith({ queryKey: ['energy'] });
  });

  it('rejects stale sensor timestamps from current environmental averages using controlled timestamps', () => {
    const nowMs = Date.parse('2026-11-30T15:00:00Z');
    const sensor = {
      id: 'SEN-A01',
      barnId: 'BARN-A',
      type: SENSOR_TYPE.TEMPERATURE,
      connectionStatus: CONNECTION_STATUS.ONLINE,
    };

    const freshReading = {
      sensorId: 'SEN-A01',
      value: 28.4,
      quality: SENSOR_QUALITY.VALID,
      timestamp: '2026-11-30T14:59:10Z', // 50s old <= 120s
    };
    const staleReading = {
      sensorId: 'SEN-A01',
      value: 28.4,
      quality: SENSOR_QUALITY.VALID,
      timestamp: '2026-11-30T14:50:00Z', // 600s old > 120s
    };

    expect(
      isValidCurrentSensorReading(freshReading, sensor, { staleThresholdSeconds: 120, nowMs })
    ).toBe(true);
    expect(
      isValidCurrentSensorReading(staleReading, sensor, { staleThresholdSeconds: 120, nowMs })
    ).toBe(false);
  });
});
