import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { RuleForm } from '@/features/automation/components/rules/RuleForm';

/**
 * Dialog for creating a new simulated automation rule.
 */
export function CreateRuleDialog({
  open,
  onOpenChange,
  barns,
  fans,
  sensors,
  stages,
  existingRules,
  isSubmitting,
  onSubmit,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tạo quy tắc tự động mới (Mô phỏng)</DialogTitle>
          <DialogDescription>
            Cấu hình điều kiện NẾU–THÌ và tham số ổn định. Không tự động điều khiển phần cứng thật.
          </DialogDescription>
        </DialogHeader>
        <RuleForm
          barns={barns}
          fans={fans}
          sensors={sensors}
          stages={stages}
          existingRules={existingRules}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
