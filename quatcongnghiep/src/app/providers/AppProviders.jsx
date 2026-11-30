import { BrowserRouter } from 'react-router-dom';
import { QueryProvider } from '@/app/providers/QueryProvider';
import { RealtimeProvider } from '@/app/providers/RealtimeProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { TooltipProvider } from '@/components/ui/tooltip';

/**
 * Root application providers: ErrorBoundary, Theme, TanStack Query, Realtime, Toast, Tooltip, and Router.
 * @param {{ children: import('react').ReactNode }} props
 */
export function AppProviders({ children }) {
  return (
    <ErrorBoundary onReset={() => window.location.reload()}>
      <ThemeProvider>
        <QueryProvider>
          <RealtimeProvider>
            <ToastProvider>
              <TooltipProvider delayDuration={200}>
                <BrowserRouter>{children}</BrowserRouter>
              </TooltipProvider>
            </ToastProvider>
          </RealtimeProvider>
        </QueryProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
