import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './api/client';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        // 404 повторювати немає сенсу; збої мережі — до двох разів.
        retry: (failureCount, error) =>
          !(error instanceof ApiError && error.status === 404) && failureCount < 2,
        refetchOnWindowFocus: false,
      },
    },
  });
}
