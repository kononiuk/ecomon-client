'use client';

import { useEffect, type ReactNode } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { useDeviceStore } from '@/store/device-store';
import { apiClient } from '@/lib/api-client';

export function AuthHydrator({ children }: { children: ReactNode }) {
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const accessToken = useAuthStore((s) => s.accessToken);

  useEffect(() => {
    useAuthStore.getState().hydrateFromStorage();
    useDeviceStore.getState().hydratePreferences();
  }, []);

  // Schedule token refresh after hydration
  useEffect(() => {
    if (isHydrated && accessToken) {
      apiClient.scheduleTokenRefresh(accessToken);
    }
  }, [isHydrated, accessToken]);

  if (!isHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  return <>{children}</>;
}
