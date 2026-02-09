'use client';

import { DeviceCard } from './DeviceCard';
import { useDeviceStore } from '@/store/device-store';
import { Skeleton } from '@/components/ui';
import type { Device } from '@/types/api';

interface DeviceListProps {
  devices: Device[];
  isLoading: boolean;
}

export function DeviceList({ devices, isLoading }: DeviceListProps) {
  const selectedDevices = useDeviceStore((s) => s.selectedDevices);
  const toggleDeviceSelection = useDeviceStore((s) => s.toggleDeviceSelection);

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
    );
  }

  if (devices.length === 0) {
    return (
      <div className="rounded-xl border-2 border-dashed border-gray-300 p-12 text-center dark:border-gray-600">
        <p className="text-gray-500 dark:text-gray-400">No devices found.</p>
        <p className="mt-1 text-sm text-gray-400">
          Make sure your EcoFlow credentials are correct and you have devices linked to your account.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {devices.map((device) => (
        <DeviceCard
          key={device.sn}
          device={device}
          isSelected={selectedDevices.includes(device.sn)}
          onToggle={() => toggleDeviceSelection(device.sn)}
        />
      ))}
    </div>
  );
}
