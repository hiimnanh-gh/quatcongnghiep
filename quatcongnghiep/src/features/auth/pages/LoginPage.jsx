import { useLocation, useNavigate } from 'react-router-dom';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { LoginBrandPanel } from '@/features/auth/components/LoginBrandPanel';
import { LoginForm } from '@/features/auth/components/LoginForm';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const destination = location.state?.from?.pathname || ROUTE_PATHS.DASHBOARD;

  return (
    <section className="border-border-default bg-bg-surface grid w-full overflow-hidden rounded-[var(--radius-xl)] border shadow-[var(--shadow-card)] lg:grid-cols-[45%_55%]">
      <LoginBrandPanel />
      <div className="flex items-center justify-center p-6 sm:p-10">
        <LoginForm onSuccess={() => navigate(destination, { replace: true })} />
      </div>
    </section>
  );
}

export default LoginPage;
