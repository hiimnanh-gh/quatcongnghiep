import { useMemo, useState } from 'react';
import { CONNECTION_STATUS } from '@/constants/connectionStatus';
import { OPERATION_MODE } from '@/constants/operationMode';
import { SENSOR_QUALITY, SENSOR_TYPE } from '@/constants/sensorType';
import {
  evaluateRuleSet,
  runDeterministicTimelineSimulation,
} from '@/features/automation/utils/ruleEvaluator';

/**
 * Dry-run rule simulator hook. Never modifies actual or mock device telemetry.
 */
export function useRuleSimulation({ barns = [], rules = [], fans = [], stages = [] }) {
  const [selectedBarnId, setSelectedBarnId] = useState(barns[0]?.id || 'BARN-A');
  const [selectedRuleId, setSelectedRuleId] = useState('ALL');
  const [operationMode, setOperationMode] = useState(OPERATION_MODE.AUTO);
  const [connectionStatus, setConnectionStatus] = useState(CONNECTION_STATUS.ONLINE);
  const [measurementQuality, setMeasurementQuality] = useState(SENSOR_QUALITY.VALID);
  const [timeStr, setTimeStr] = useState('14:00');
  const [readingsInput, setReadingsInput] = useState({
    [SENSOR_TYPE.TEMPERATURE]: 29.0,
    [SENSOR_TYPE.HUMIDITY]: 70.0,
    [SENSOR_TYPE.AMMONIA]: 12.0,
    [SENSOR_TYPE.CO2]: 1600,
    [SENSOR_TYPE.AIR_VELOCITY]: 1.8,
    [SENSOR_TYPE.DIFFERENTIAL_PRESSURE]: 18.0,
  });

  const activeBarnId = barns.some((b) => b.id === selectedBarnId)
    ? selectedBarnId
    : barns[0]?.id || 'BARN-A';

  const barnRules = useMemo(
    () => rules.filter((r) => r.barnId === activeBarnId),
    [rules, activeBarnId]
  );

  const targetRules = useMemo(
    () =>
      selectedRuleId === 'ALL'
        ? barnRules
        : barnRules.filter((r) => r.id === selectedRuleId),
    [barnRules, selectedRuleId]
  );

  const sensorReadingsMap = useMemo(() => {
    const map = {};
    for (const [sensorType, value] of Object.entries(readingsInput)) {
      map[sensorType] = {
        value: measurementQuality === SENSOR_QUALITY.MISSING ? null : Number(value),
        quality: measurementQuality,
        connectionStatus,
      };
    }
    return map;
  }, [readingsInput, measurementQuality, connectionStatus]);

  const result = useMemo(
    () =>
      evaluateRuleSet({
        rules: targetRules,
        sensorReadingsMap,
        timeStr,
        fans,
        stages,
        operationMode,
      }),
    [targetRules, sensorReadingsMap, timeStr, fans, stages, operationMode]
  );

  const timelineRule = targetRules[0] || barnRules[0] || null;
  const timeline = useMemo(() => {
    if (!timelineRule) return [];
    const t = timelineRule.threshold;
    const h = timelineRule.hysteresis || 0.5;
    const isUpper = ['gt', 'gte'].includes(timelineRule.condition);
    const activeVal = isUpper ? t + 1 : t - 1;
    const hysteresisVal = isUpper ? t - h * 0.5 : t + h * 0.5;
    const releaseVal = isUpper ? t - h - 1 : t + h + 1;

    const makeMap = (val, quality = SENSOR_QUALITY.VALID) => ({
      [timelineRule.sensorType]: {
        value: quality === SENSOR_QUALITY.MISSING ? null : val,
        quality,
        connectionStatus: CONNECTION_STATUS.ONLINE,
      },
    });

    return runDeterministicTimelineSimulation({
      rule: { ...timelineRule, enabled: true },
      fans,
      stages,
      operationMode,
      steps: [
        { label: '0s (Vượt ngưỡng)', offsetSeconds: 0, sensorReadingsMap: makeMap(activeVal) },
        {
          label: `+${timelineRule.activationDelaySeconds || 30}s (Hết trễ kích hoạt)`,
          offsetSeconds: timelineRule.activationDelaySeconds || 30,
          sensorReadingsMap: makeMap(activeVal),
        },
        {
          label: '+90s (Vùng trễ Hysteresis)',
          offsetSeconds: 90,
          sensorReadingsMap: makeMap(hysteresisVal),
        },
        {
          label: '+150s (Cảm biến thiếu dữ liệu)',
          offsetSeconds: 150,
          sensorReadingsMap: makeMap(null, SENSOR_QUALITY.MISSING),
        },
        {
          label: '+240s (Thoát ngưỡng hoàn toàn)',
          offsetSeconds: 240,
          sensorReadingsMap: makeMap(releaseVal),
        },
      ],
    });
  }, [timelineRule, fans, stages, operationMode]);

  return {
    activeBarnId,
    setSelectedBarnId,
    barnRules,
    selectedRuleId,
    setSelectedRuleId,
    operationMode,
    setOperationMode,
    connectionStatus,
    setConnectionStatus,
    measurementQuality,
    setMeasurementQuality,
    timeStr,
    setTimeStr,
    readingsInput,
    setReadingValue: (sensorType, value) =>
      setReadingsInput((prev) => ({ ...prev, [sensorType]: value })),
    result,
    timelineRule,
    timeline,
  };
}
