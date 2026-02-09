'use client';

import { useState, useCallback } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { useDeviceStore } from '@/store/device-store';
import { apiClient, ApiError } from '@/lib/api-client';

export function useAuth() {
  const { user, isAuthenticated, isHydrated } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await apiClient.login(email, password);
    } catch (e) {
      const message = e instanceof ApiError ? e.message : 'Login failed';
      setError(message);
      throw e;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await apiClient.register(email, password);
    } catch (e) {
      const message = e instanceof ApiError ? e.message : 'Registration failed';
      setError(message);
      throw e;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    apiClient.clearRefreshTimer();
    useDeviceStore.getState().clearUpdates();
    useAuthStore.getState().logout();
  }, []);

  return { user, isAuthenticated, isHydrated, isLoading, error, login, register, logout, setError };
}
