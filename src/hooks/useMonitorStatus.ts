'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';

export function useMonitorStatus() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return useQuery({
    queryKey: ['monitor-status'],
    queryFn: () => apiClient.getMonitorStatus(),
    enabled: isAuthenticated,
    refetchInterval: 10000,
  });
}
