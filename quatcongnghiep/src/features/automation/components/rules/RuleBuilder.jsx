import { RuleActionBuilder } from '@/features/automation/components/rules/RuleActionBuilder';
import { RuleConditionBuilder } from '@/features/automation/components/rules/RuleConditionBuilder';
import { RuleSafetySettings } from '@/features/automation/components/rules/RuleSafetySettings';

/**
 * Visual IF–THEN–SAFETY rule builder composing condition, action, and stability blocks.
 */
export function RuleBuilder({
  draft,
  onChange,
  barnSensors = [],
  barnFans = [],
  barnStages = [],
}) {
  return (
    <div className="space-y-4">
      <RuleConditionBuilder
        logicOperator={draft.logicOperator}
        onLogicOperatorChange={(logicOperator) => onChange({ logicOperator })}
        conditions={draft.conditions}
        onConditionsChange={(conditions) => {
          const primary = conditions.find((c) => c.sourceType !== 'time') || conditions[0];
          onChange({
            conditions,
            ...(primary?.sensorType
              ? {
                  sensorType: primary.sensorType,
                  condition: primary.operator,
                  threshold: primary.value ?? 0,
                  thresholdMax: primary.valueMax ?? null,
                  unit: primary.unit || draft.unit,
                }
              : {}),
          });
        }}
        barnSensors={barnSensors}
      />

      <RuleActionBuilder
        actionType={draft.actionType}
        onActionTypeChange={(actionType) => onChange({ actionType })}
        targetStageId={draft.targetStageId}
        onTargetStageChange={(targetStageId) => onChange({ targetStageId })}
        targetFanIds={draft.targetFanIds}
        onTargetFansChange={(targetFanIds) => onChange({ targetFanIds })}
        targetSpeed={draft.targetSpeed}
        onTargetSpeedChange={(targetSpeed) => onChange({ targetSpeed })}
        targetFanOperation={draft.targetFanOperation}
        onTargetFanOperationChange={(targetFanOperation) => onChange({ targetFanOperation })}
        notificationMessage={draft.notificationMessage}
        onNotificationMessageChange={(notificationMessage) => onChange({ notificationMessage })}
        barnFans={barnFans}
        barnStages={barnStages}
      />

      <RuleSafetySettings
        hysteresis={draft.hysteresis}
        onHysteresisChange={(hysteresis) => onChange({ hysteresis })}
        priority={draft.priority}
        onPriorityChange={(priority) => onChange({ priority })}
        activationDelaySeconds={draft.activationDelaySeconds}
        onActivationDelayChange={(activationDelaySeconds) => onChange({ activationDelaySeconds })}
        deactivationDelaySeconds={draft.deactivationDelaySeconds}
        onDeactivationDelayChange={(deactivationDelaySeconds) =>
          onChange({ deactivationDelaySeconds })
        }
        minRunningSeconds={draft.minRunningSeconds}
        onMinRunningChange={(minRunningSeconds) => onChange({ minRunningSeconds })}
        minStoppedSeconds={draft.minStoppedSeconds}
        onMinStoppedChange={(minStoppedSeconds) => onChange({ minStoppedSeconds })}
        cooldownSeconds={draft.cooldownSeconds}
        onCooldownChange={(cooldownSeconds) => onChange({ cooldownSeconds })}
        unit={draft.unit}
      />
    </div>
  );
}
