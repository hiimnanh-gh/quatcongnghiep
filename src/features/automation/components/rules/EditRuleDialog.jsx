import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { RuleForm } from '@/features/automation/components/rules/RuleForm';

/**
 * Dialog for editing an existing simulated automation rule.
 */
export function EditRuleDialog({
  rule,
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
          <DialogTitle>Chỉnh sửa quy tắc tự động</DialogTitle>
          <DialogDescription>
            Mã quy tắc: {rule?.id || '—'} · Mọi thay đổi được kiểm tra xung đột trước khi áp dụng.
          </DialogDescription>
        </DialogHeader>
        {rule && (
          <RuleForm
            key={rule.id}
            initialRule={rule}
            barns={barns}
            fans={fans}
            sensors={sensors}
            stages={stages}
            existingRules={existingRules}
            isSubmitting={isSubmitting}
            onSubmit={onSubmit}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
