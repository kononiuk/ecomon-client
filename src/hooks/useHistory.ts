'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';

interface UseHistoryParams {
  deviceSn: string;
  from?: string;
  to?: string;
  limit?: number;
  enabled?: boolean;
}

export function useHistory({ deviceSn, from, to, limit = 200, enabled = true }: UseHistoryParams) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return useQuery({
    queryKey: ['history', deviceSn, from, to, limit],
    queryFn: () => apiClient.getHistory({ deviceSn, from, to, limit }),
    enabled: enabled && isAuthenticated && !!deviceSn,
    staleTime: 30000,
    refetchOnWindowFocus: false,
  });
}
