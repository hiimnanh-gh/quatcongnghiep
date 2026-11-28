import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { PermissionGuard } from '@/app/router/PermissionGuard';
import { ProtectedRoute } from '@/app/router/ProtectedRoute';
import { PublicOnlyRoute } from '@/app/router/PublicOnlyRoute';
import { ROUTE_PATHS } from '@/app/router/routeConfig';
import { RouteErrorBoundary } from '@/app/router/RouteErrorBoundary';
import { RouteLoading } from '@/app/router/RouteLoading';
import { RouteScrollManager } from '@/app/router/RouteScrollManager';
import { PERMISSIONS } from '@/constants/permissions';
import { useSession } from '@/features/auth/hooks/useSession';
import { AuthLayout } from '@/layouts/AuthLayout';
import { MainLayout } from '@/layouts/MainLayout';
import { MinimalLayout } from '@/layouts/MinimalLayout';

const DashboardPage = lazy(() => import('@/features/dashboard/pages/DashboardPage'));
const BarnsPage = lazy(() => import('@/features/barns/pages/BarnsPage'));
const BarnDetailPage = lazy(() => import('@/features/barns/pages/BarnDetailPage'));
const FansPage = lazy(() => import('@/features/fans/pages/FansPage'));
const FanDetailPage = lazy(() => import('@/features/fans/pages/FanDetailPage'));
const EnvironmentPage = lazy(() => import('@/features/environment/pages/EnvironmentPage'));
const AutomationPage = lazy(() => import('@/features/automation/pages/AutomationPage'));
const EnergyPage = lazy(() => import('@/features/energy/pages/EnergyPage'));
const AlertsPage = lazy(() => import('@/features/alerts/pages/AlertsPage'));
const AlertDetailPage = lazy(() => import('@/features/alerts/pages/AlertDetailPage'));
const HistoryPage = lazy(() => import('@/features/history/pages/HistoryPage'));
const SettingsPage = lazy(() => import('@/features/settings/pages/SettingsPage'));
const ProfilePage = lazy(() => import('@/features/auth/pages/ProfilePage'));
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const ForgotPasswordPage = lazy(() => import('@/features/auth/pages/ForgotPasswordPage'));
const ForbiddenPage = lazy(() => import('@/pages/errors/ForbiddenPage'));
const NotFoundPage = lazy(() => import('@/pages/errors/NotFoundPage'));

const DesignSystemPreview = import.meta.env.DEV
  ? lazy(() =>
      import('@/pages/DesignSystemPreview').then((m) => ({ default: m.DesignSystemPreview }))
    )
  : null;

const UIComponentShowcase = import.meta.env.DEV
  ? lazy(() =>
      import('@/components/dev/ui-showcase/UIComponentShowcase').then((m) => ({
        default: m.UIComponentShowcase,
      }))
    )
  : null;

const DataIntegrationPreview = import.meta.env.DEV
  ? lazy(() =>
      import('@/components/dev/DataIntegrationPreview').then((m) => ({
        default: m.DataIntegrationPreview,
      }))
    )
  : null;

/**
 * Centralized application router with session initialization, route protection, and RBAC guards.
 */
export function AppRouter() {
  const { isInitialized, initializeSession } = useSession();

  useEffect(() => {
    if (!isInitialized) {
      initializeSession();
    }
  }, [isInitialized, initializeSession]);

  return (
    <RouteErrorBoundary>
      <RouteScrollManager />
      <Suspense fallback={<RouteLoading />}>
        <Routes>
          <Route
            path={ROUTE_PATHS.ROOT}
            element={<Navigate to={ROUTE_PATHS.DASHBOARD} replace />}
          />

          <Route element={<PublicOnlyRoute />}>
            <Route element={<AuthLayout />}>
              <Route path={ROUTE_PATHS.LOGIN} element={<LoginPage />} />
              <Route path={ROUTE_PATHS.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path={ROUTE_PATHS.DASHBOARD} element={<DashboardPage />} />
              <Route path={ROUTE_PATHS.BARNS} element={<BarnsPage />} />
              <Route path={ROUTE_PATHS.BARN_DETAIL} element={<BarnDetailPage />} />
              <Route path={ROUTE_PATHS.FANS} element={<FansPage />} />
              <Route path={ROUTE_PATHS.FAN_DETAIL} element={<FanDetailPage />} />
              <Route path={ROUTE_PATHS.ENVIRONMENT} element={<EnvironmentPage />} />
              <Route
                path={ROUTE_PATHS.AUTOMATION}
                element={
                  <PermissionGuard requiredPermission={PERMISSIONS.MANAGE_AUTOMATION}>
                    <AutomationPage />
                  </PermissionGuard>
                }
              />
              <Route path={ROUTE_PATHS.ENERGY} element={<EnergyPage />} />
              <Route path={ROUTE_PATHS.ALERTS} element={<AlertsPage />} />
              <Route path={ROUTE_PATHS.ALERT_DETAIL} element={<AlertDetailPage />} />
              <Route path={ROUTE_PATHS.HISTORY} element={<HistoryPage />} />
              <Route
                path={ROUTE_PATHS.SETTINGS}
                element={
                  <PermissionGuard requiredPermission={PERMISSIONS.MANAGE_DEVICES}>
                    <SettingsPage />
                  </PermissionGuard>
                }
              />
              <Route path={ROUTE_PATHS.PROFILE} element={<ProfilePage />} />
            </Route>
          </Route>

          <Route element={<MinimalLayout />}>
            <Route path={ROUTE_PATHS.FORBIDDEN} element={<ForbiddenPage />} />
            <Route path={ROUTE_PATHS.NOT_FOUND} element={<NotFoundPage />} />
            {import.meta.env.DEV && DesignSystemPreview && (
              <Route path={ROUTE_PATHS.DEV_DESIGN_SYSTEM} element={<DesignSystemPreview />} />
            )}
            {import.meta.env.DEV && UIComponentShowcase && (
              <Route
                path={ROUTE_PATHS.DEV_COMPONENTS}
                element={
                  <div className="w-full max-w-6xl py-6">
                    <UIComponentShowcase />
                  </div>
                }
              />
            )}
            {import.meta.env.DEV && DataIntegrationPreview && (
              <Route path="/dev/data-integration" element={<DataIntegrationPreview />} />
            )}
            {import.meta.env.DEV && (
              <Route
                path="/_dev/design-system"
                element={<Navigate to={ROUTE_PATHS.DEV_DESIGN_SYSTEM} replace />}
              />
            )}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </RouteErrorBoundary>
  );
}
