import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/config/queryKeys';
import { userService } from '@/features/settings/services/userService';

export function useUsers(options = {}) {
  return useQuery({
    queryKey: queryKeys.users.all,
    queryFn: ({ signal }) => userService.getUsers({ signal }),
    staleTime: 30_000,
    ...options,
  });
}
