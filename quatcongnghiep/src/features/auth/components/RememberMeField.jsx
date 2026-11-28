import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

export function RememberMeField({ checked, onCheckedChange, disabled }) {
  return (
    <div className="flex items-center gap-2">
      <Checkbox
        id="login-remember-me"
        checked={Boolean(checked)}
        onCheckedChange={(val) => onCheckedChange?.(Boolean(val))}
        disabled={disabled}
      />
      <Label
        htmlFor="login-remember-me"
        className="text-text-secondary cursor-pointer text-sm font-normal"
      >
        Ghi nhớ đăng nhập
      </Label>
    </div>
  );
}
