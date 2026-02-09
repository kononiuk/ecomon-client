'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useDevices } from '@/hooks/useDevices';
import { useMonitorStatus } from '@/hooks/useMonitorStatus';
import { useDeleteCredentials } from '@/hooks/useCredentials';
import { useDeviceStore } from '@/store/device-store';
import { apiClient, ApiError } from '@/lib/api-client';
import { CredentialsForm } from '@/components/device/CredentialsForm';
import { DeviceList } from '@/components/device/DeviceList';
import { Button, Badge } from '@/components/ui';
import { toast } from '@/components/ui/Toast';

export default function DevicesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: devices, isLoading, error } = useDevices();
  const { data: monitorStatus } = useMonitorStatus();
  const deleteCredentials = useDeleteCredentials();
  const selectedDevices = useDeviceStore((s) => s.selectedDevices);
  const setSelectedDevices = useDeviceStore((s) => s.setSelectedDevices);
  const [showCredentialsForm, setShowCredentialsForm] = useState(false);

  const startMonitoring = useMutation({
    mutationFn: (deviceSns: string[]) => apiClient.startMonitoring(deviceSns.length > 0 ? deviceSns : undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['monitor-status'] });
      toast('Monitoring started', 'success');
      router.push('/monitoring');
    },
    onError: (err: Error) => {
      toast(err.message || 'Failed to start monitoring', 'error');
    },
  });

  // Check if the error is a credentials issue (404 or similar)
  const needsCredentials = error instanceof ApiError && (error.status === 404 || error.status === 400);
  const isMonitoring = monitorStatus?.isRunning;

  if (needsCredentials || showCredentialsForm) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-bold text-gray-900 dark:text-gray-100">Setup</h1>
        <CredentialsForm onSuccess={() => setShowCredentialsForm(false)} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Devices</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Select devices to monitor
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isMonitoring && (
            <div className="flex items-center gap-2">
              <Badge variant="success">Monitoring Active</Badge>
              <Button variant="ghost" size="sm" onClick={() => router.push('/monitoring')}>
                Go to Monitoring
              </Button>
            </div>
          )}
          {!isMonitoring && (
            <Button
              onClick={() => startMonitoring.mutate(selectedDevices)}
              isLoading={startMonitoring.isPending}
              disabled={!devices || devices.length === 0}
            >
              {selectedDevices.length > 0
                ? `Monitor ${selectedDevices.length} Device${selectedDevices.length > 1 ? 's' : ''}`
                : 'Monitor All Devices'}
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (devices) {
                const allSelected = devices.every((d) => selectedDevices.includes(d.sn));
                if (allSelected) {
                  setSelectedDevices([]);
                } else {
                  setSelectedDevices(devices.map((d) => d.sn));
                }
              }
            }}
          >
            {devices && devices.every((d) => selectedDevices.includes(d.sn)) ? 'Deselect All' : 'Select All'}
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              if (confirm('Delete your EcoFlow credentials? You will need to re-enter them.')) {
                deleteCredentials.mutate();
              }
            }}
            isLoading={deleteCredentials.isPending}
          >
            Delete Credentials
          </Button>
        </div>
      </div>

      {error && !needsCredentials && (
        <div className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
          {error.message || 'Failed to load devices'}
        </div>
      )}

      <DeviceList devices={devices || []} isLoading={isLoading} />
    </div>
  );
}
