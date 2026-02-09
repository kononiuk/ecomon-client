'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';

export function useDevices() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return useQuery({
    queryKey: ['devices'],
    queryFn: () => apiClient.getDevices(),
    enabled: isAuthenticated,
    refetchInterval: 60000,
    select: (data) => data.data,
  });
}
