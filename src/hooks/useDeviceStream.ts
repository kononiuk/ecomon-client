'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { useDeviceStore } from '@/store/device-store';
import { apiClient } from '@/lib/api-client';
import { SSEClient, createSSEClient } from '@/lib/sse-client';
import type { DeviceUpdate, SSEConnectionStatus } from '@/types/api';

export function useDeviceStream(devices?: string[]) {
  const sseClientRef = useRef<SSEClient | null>(null);
  const connectionStatus = useDeviceStore((s) => s.connectionStatus);
  const devicesKey = devices?.join(',') ?? '';

  const getAccessToken = useCallback(() => {
    return useAuthStore.getState().accessToken;
  }, []);

  const onUpdate = useCallback((update: DeviceUpdate) => {
    useDeviceStore.getState().addDeviceUpdate(update);
  }, []);

  const onStatusChange = useCallback((status: SSEConnectionStatus) => {
    useDeviceStore.getState().setConnectionStatus(status);
  }, []);

  const onAuthError = useCallback(async (): Promise<string | null> => {
    try {
      const result = await apiClient.refreshAccessToken();
      return result.accessToken;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    // Don't connect if no devices specified
    if (!devices || devices.length === 0) return;

    const client = createSSEClient(getAccessToken, onUpdate, onStatusChange, onAuthError);
    sseClientRef.current = client;
    client.connect(devices);

    return () => {
      client.disconnect();
      sseClientRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [devicesKey, getAccessToken, onUpdate, onStatusChange, onAuthError]);

  const disconnect = useCallback(() => {
    sseClientRef.current?.disconnect();
  }, []);

  return { connectionStatus, disconnect };
}
