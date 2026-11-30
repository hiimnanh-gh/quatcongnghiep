import { QueryClient } from '@tanstack/react-query';

export const QUERY_STALE_TIMES = Object.freeze({
  STATIC_METADATA: 5 * 60 * 1000,
  OPERATIONAL_CONFIG: 60 * 1000,
  LIVE_TELEMETRY: 10 * 1000,
});

function shouldRetryQuery(failureCount, error) {
  if (error?.isCanceled) return false;
  if ([401, 403, 404, 422].includes(error?.status)) return false;
  return failureCount < 1;
}

/**
 * Create a configured TanStack QueryClient instance.
 */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: QUERY_STALE_TIMES.OPERATIONAL_CONFIG,
        gcTime: 10 * 60 * 1000,
        retry: shouldRetryQuery,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

export const queryClient = createQueryClient();
