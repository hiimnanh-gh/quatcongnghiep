import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';

/**
 * Route-level error boundary handling lazy-loading or rendering failures.
 */
export function RouteErrorBoundary({ children }) {
  return <ErrorBoundary onReset={() => window.location.reload()}>{children}</ErrorBoundary>;
}
