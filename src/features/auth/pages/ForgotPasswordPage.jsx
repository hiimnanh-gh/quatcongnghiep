import { Brand } from '@/components/common/branding/Brand';
import { ThemeToggle } from '@/components/common/theme/ThemeToggle';
import { Card } from '@/components/ui/card';
import { ForgotPasswordForm } from '@/features/auth/components/ForgotPasswordForm';

export function ForgotPasswordPage() {
  return (
    <Card className="w-full max-w-md p-6 sm:p-8">
      <div className="mb-4 flex items-center justify-between">
        <Brand size="sm" showTagline={false} />
        <ThemeToggle />
      </div>
      <ForgotPasswordForm />
    </Card>
  );
}

export default ForgotPasswordPage;
