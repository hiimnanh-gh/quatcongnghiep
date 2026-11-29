import { Progress } from '@/components/ui/progress';
import { COMMAND_STATUS } from '@/constants/commandStatus';
import { CommandStatusIndicator } from '@/features/fans/components/control/CommandStatusIndicator';

function getProgressPercent(status) {
  switch (status) {
    case COMMAND_STATUS.CREATED:
      return 20;
    case COMMAND_STATUS.SUBMITTED:
      return 35;
    case COMMAND_STATUS.PENDING:
      return 55;
    case COMMAND_STATUS.ACCEPTED:
      return 75;
    case COMMAND_STATUS.CONFIRMED:
    case COMMAND_STATUS.REJECTED:
    case COMMAND_STATUS.TIMEOUT:
    case COMMAND_STATUS.FAILED:
      return 100;
    default:
      return 0;
  }
}

/**
 * Displays active or recently resolved command lifecycle progress and error details.
 */
export function CommandProgress({ command }) {
  if (!command) return null;

  return (
    <div className="border-border-default bg-bg-muted/40 space-y-2 rounded-[var(--radius-md)] border p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono-tech text-text-secondary text-xs">
          Lệnh {command.id} · {command.commandType}
        </span>
        <CommandStatusIndicator status={command.status} />
      </div>

      <Progress value={getProgressPercent(command.status)} className="h-1.5" />

      {command.errorMessage && (
        <p className="text-[var(--status-fault-fg)] text-xs font-medium">{command.errorMessage}</p>
      )}
    </div>
  );
}
