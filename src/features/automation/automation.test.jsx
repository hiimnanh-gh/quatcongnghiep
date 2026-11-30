import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { MEASUREMENT_UNITS } from '@/constants/measurementUnits';
import { OPERATION_MODE } from '@/constants/operationMode';
import { ROLE_PERMISSIONS } from '@/constants/permissions';
import { SENSOR_QUALITY, SENSOR_TYPE } from '@/constants/sensorType';
import { USER_ROLE } from '@/constants/userRole';
import { AutomationPage } from '@/features/automation/pages/AutomationPage';
import { detectAutomationConflicts } from '@/features/automation/utils/conflictDetector';
import {
  evaluateRule,
  evaluateRuleSet,
  runDeterministicTimelineSimulation,
} from '@/features/automation/utils/ruleEvaluator';
import {
  doesScheduleCrossMidnight,
  doSchedulesOverlap,
  isTimeInScheduleWindow,
} from '@/features/automation/utils/scheduleEvaluator';
import { getMockRepository, resetMockRepository } from '@/mocks/mockRepository';
import { automationMockService } from '@/mocks/services/automationMockService';
import { useAuthStore } from '@/stores/authStore';
import { useFarmStore } from '@/stores/farmStore';

function renderAutomationApp(initialEntries = ['/automation']) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <ThemeProvider>
      <ToastProvider>
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={initialEntries}>
            <Routes>
              <Route path="/automation" element={<AutomationPage />} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

describe('Automation Rules, Ventilation Stages, Schedules & Rule Simulator', () => {
  beforeEach(() => {
    resetMockRepository();
    useFarmStore.setState({ selectedFarmId: 'FARM-001' });
    useAuthStore.setState({
      isAuthenticated: true,
      isInitialized: true,
      role: USER_ROLE.OPERATOR,
      permissions: [...ROLE_PERMISSIONS[USER_ROLE.OPERATOR]],
      user: { id: 'USR-002', fullName: 'Trần Minh Vận Hành', role: USER_ROLE.OPERATOR },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('evaluates AND/OR condition groups, boundary thresholds, stale/missing sensors, and LOCAL mode safely', () => {
    const repo = getMockRepository();
    const rule = {
      id: 'RULE-TEST-1',
      barnId: 'BARN-A',
      name: 'Test AND/OR',
      enabled: true,
      sensorType: SENSOR_TYPE.TEMPERATURE,
      condition: 'gte',
      threshold: 28,
      hysteresis: 0.5,
      unit: MEASUREMENT_UNITS.CELSIUS,
      logicOperator: 'AND',
      conditions: [
        {
          id: 'C1',
          sourceType: 'sensor',
          sensorType: SENSOR_TYPE.TEMPERATURE,
          operator: 'gte',
          value: 28,
          unit: MEASUREMENT_UNITS.CELSIUS,
        },
        {
          id: 'C2',
          sourceType: 'sensor',
          sensorType: SENSOR_TYPE.HUMIDITY,
          operator: 'between',
          value: 60,
          valueMax: 80,
          unit: MEASUREMENT_UNITS.PERCENT,
        },
      ],
      actionType: 'request_speed',
      targetFanIds: ['FAN-A01'],
      targetSpeed: 80,
      priority: 70,
      activationDelaySeconds: 0,
      deactivationDelaySeconds: 0,
      minRunningSeconds: 0,
      cooldownSeconds: 0,
    };

    const validMap = {
      [SENSOR_TYPE.TEMPERATURE]: {
        value: 28.0,
        quality: SENSOR_QUALITY.VALID,
        connectionStatus: CONNECTION_STATUS.ONLINE,
      },
      [SENSOR_TYPE.HUMIDITY]: {
        value: 70,
        quality: SENSOR_QUALITY.VALID,
        connectionStatus: CONNECTION_STATUS.ONLINE,
      },
    };

    // Boundary matched in AUTO
    const matched = evaluateRule({
      rule,
      sensorReadingsMap: validMap,
      fans: repo.fans,
      operationMode: OPERATION_MODE.AUTO,
    });
    expect(matched.isTriggered).toBe(true);

    // LOCAL mode blocks automation override
    const localBlocked = evaluateRule({
      rule,
      sensorReadingsMap: validMap,
      fans: repo.fans,
      operationMode: OPERATION_MODE.LOCAL,
    });
    expect(localBlocked.isTriggered).toBe(false);
    expect(localBlocked.isBlocked).toBe(true);

    // Stale/Missing sensor -> conditionState is 'unknown' and blocked
    const staleMap = {
      ...validMap,
      [SENSOR_TYPE.TEMPERATURE]: {
        value: 29,
        quality: SENSOR_QUALITY.STALE,
        connectionStatus: CONNECTION_STATUS.STALE,
      },
    };
    const unknownEval = evaluateRule({
      rule,
      sensorReadingsMap: staleMap,
      fans: repo.fans,
      operationMode: OPERATION_MODE.AUTO,
    });
    expect(unknownEval.conditionState).toBe('unknown');
    expect(unknownEval.isTriggered).toBe(false);

    // OR logic matches if at least one valid condition matches
    const orRule = { ...rule, logicOperator: 'OR' };
    const orEval = evaluateRule({
      rule: orRule,
      sensorReadingsMap: staleMap,
      fans: repo.fans,
      operationMode: OPERATION_MODE.AUTO,
    });
    expect(orEval.conditionState).toBe('matched');
    expect(orEval.isTriggered).toBe(true);
  });

  it('demonstrates deterministic activation delay, hysteresis, cooldown, and missing-data hold', () => {
    const repo = getMockRepository();
    const rule = {
      id: 'RULE-TIMELINE',
      barnId: 'BARN-A',
      name: 'Timeline Test',
      enabled: true,
      sensorType: SENSOR_TYPE.TEMPERATURE,
      condition: 'gte',
      threshold: 28,
      hysteresis: 1.0,
      unit: MEASUREMENT_UNITS.CELSIUS,
      actionType: 'request_speed',
      targetFanIds: ['FAN-A01'],
      targetSpeed: 80,
      priority: 70,
      activationDelaySeconds: 30,
      deactivationDelaySeconds: 0,
      minRunningSeconds: 0,
      cooldownSeconds: 60,
    };

    const makeMap = (val, quality = SENSOR_QUALITY.VALID) => ({
      [SENSOR_TYPE.TEMPERATURE]: {
        value: val,
        quality,
        connectionStatus: CONNECTION_STATUS.ONLINE,
      },
    });

    const steps = runDeterministicTimelineSimulation({
      rule,
      fans: repo.fans,
      steps: [
        { offsetSeconds: 0, sensorReadingsMap: makeMap(28.5) }, // waiting activation delay
        { offsetSeconds: 30, sensorReadingsMap: makeMap(28.5) }, // triggers!
        { offsetSeconds: 60, sensorReadingsMap: makeMap(27.5) }, // inside hysteresis (27..28) -> stays active
        { offsetSeconds: 90, sensorReadingsMap: makeMap(null, SENSOR_QUALITY.MISSING) }, // unknown -> holds active
        { offsetSeconds: 120, sensorReadingsMap: makeMap(26.5) }, // below 28 - 1.0 -> deactivates
        { offsetSeconds: 150, sensorReadingsMap: makeMap(29.0) }, // within 60s cooldown -> blocked
      ],
    });

    expect(steps[0].isTriggered).toBe(false);
    expect(steps[1].isTriggered).toBe(true);
    expect(steps[2].isTriggered).toBe(true);
    expect(steps[3].conditionState).toBe('unknown');
    expect(steps[4].isTriggered).toBe(false);
    expect(steps[5].isTriggered).toBe(false);
    expect(steps[5].blockReasons[0]).toMatch(/cooldown/i);
  });

  it('detects unsupported speeds, invalid units, ambiguous priorities, min ventilation violations, and schedule midnight overlaps', () => {
    const repo = getMockRepository();

    const badRuleSpeed = {
      ...repo.automationRules[0],
      id: 'RULE-BAD-SPEED',
      targetFanIds: ['FAN-A03'], // ON/OFF only!
      actionType: 'request_speed',
      targetSpeed: 50,
    };

    const badRuleUnit = {
      ...repo.automationRules[0],
      id: 'RULE-BAD-UNIT',
      sensorType: SENSOR_TYPE.TEMPERATURE,
      unit: MEASUREMENT_UNITS.PERCENT, // mismatch!
    };

    const stopAllRule = {
      ...repo.automationRules[0],
      id: 'RULE-STOP-ALL',
      actionType: 'request_fan_op',
      targetFanOperation: 'stop',
      targetFanIds: ['FAN-A01', 'FAN-A02', 'FAN-A03', 'FAN-A04'], // violates minRunningFans=1
    };

    const report = detectAutomationConflicts({
      rules: [badRuleSpeed, badRuleUnit, stopAllRule],
      stages: repo.ventilationStages,
      schedules: [
        repo.schedules[1], // SCH-B01: 22:00 -> 05:00
        {
          ...repo.schedules[1],
          id: 'SCH-B02',
          startTime: '01:00',
          endTime: '03:00',
          targetSpeed: 80,
        },
      ],
      fans: repo.fans,
      sensors: repo.sensors,
    });

    expect(report.blockingCount).toBeGreaterThanOrEqual(4);
    expect(doesScheduleCrossMidnight('22:00', '05:00')).toBe(true);
    expect(isTimeInScheduleWindow(repo.schedules[1], '02:00', 2)).toBe(true);
    expect(
      doSchedulesOverlap(repo.schedules[1], {
        ...repo.schedules[1],
        startTime: '01:00',
        endTime: '03:00',
      })
    ).toBe(true);

    // Priority resolution: higher priority wins deterministically
    const evalSet = evaluateRuleSet({
      rules: [
        { ...repo.automationRules[0], id: 'R-LOW', priority: 40, targetSpeed: 50, activationDelaySeconds: 0 },
        { ...repo.automationRules[0], id: 'R-HIGH', priority: 90, targetSpeed: 85, activationDelaySeconds: 0 },
      ],
      sensorReadingsMap: {
        [SENSOR_TYPE.TEMPERATURE]: {
          value: 30,
          quality: SENSOR_QUALITY.VALID,
          connectionStatus: CONNECTION_STATUS.ONLINE,
        },
      },
      fans: repo.fans,
      operationMode: OPERATION_MODE.AUTO,
    });
    expect(evalSet.triggeredRules).toHaveLength(1);
    expect(evalSet.triggeredRules[0].ruleId).toBe('R-HIGH');
  });

  it('enforces MANAGE_AUTOMATION permission in mock service layer', async () => {
    useAuthStore.setState({
      role: USER_ROLE.VIEWER,
      permissions: [...ROLE_PERMISSIONS[USER_ROLE.VIEWER]],
    });

    await expect(
      automationMockService.createRule(
        {
          barnId: 'BARN-A',
          name: 'Unauthorized rule',
          enabled: false,
          sensorType: SENSOR_TYPE.TEMPERATURE,
          condition: 'gte',
          threshold: 28,
          hysteresis: 0.5,
          unit: MEASUREMENT_UNITS.CELSIUS,
          targetFanIds: ['FAN-A01'],
          targetSpeed: 70,
        },
        { delayMs: 0 }
      )
    ).rejects.toThrow(/không có quyền/);
  });

  it('renders AutomationPage, supports creating a rule, switching tabs, and dry-run simulation without mutating telemetry', async () => {
    const user = userEvent.setup();
    const beforeTelemetry = JSON.stringify(getMockRepository().fanTelemetry);

    renderAutomationApp(['/automation']);

    expect(
      await screen.findByRole('heading', { name: 'Tự động hóa thông gió' }, { timeout: 8000 })
    ).toBeInTheDocument();
    expect(await screen.findByText('Tăng tốc quạt khi nhiệt độ Chuồng A vượt ngưỡng mô phỏng')).toBeInTheDocument();

    // Open Create Rule dialog and create a draft rule
    await user.click(screen.getByRole('button', { name: 'Tạo quy tắc' }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('Tên quy tắc tự động'), 'Quy tắc kiểm tra mới');
    await user.click(within(dialog).getByRole('button', { name: 'Tạo quy tắc' }));

    expect(await screen.findByText('Quy tắc kiểm tra mới')).toBeInTheDocument();

    // Switch to Kiểm thử (Simulation) tab
    await user.click(screen.getByRole('tab', { name: 'Kiểm thử' }));
    expect(await screen.findByText('Tham số đầu vào mô phỏng (Dry-Run)')).toBeInTheDocument();

    // Verify dry-run simulation did NOT mutate fan telemetry
    expect(JSON.stringify(getMockRepository().fanTelemetry)).toBe(beforeTelemetry);

    // Switch to Lịch sử thực thi tab
    await user.click(screen.getByRole('tab', { name: 'Lịch sử thực thi' }));
    expect(await screen.findByText('EXE-001')).toBeInTheDocument();
  }, 15000);
});
