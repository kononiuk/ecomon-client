'use client';

import { useEffect, useState } from 'react';
import { useDeviceStore } from '@/store/device-store';
import { Card, Badge, Skeleton } from '@/components/ui';
import { formatWatts, formatBattery, formatRelativeTime, getBatteryBgColor } from '@/lib/utils';

interface DeviceStatusCardProps {
  deviceSn: string;
  deviceName: string;
}

export function DeviceStatusCard({ deviceSn, deviceName }: DeviceStatusCardProps) {
  const update = useDeviceStore((s) => s.deviceUpdates.get(deviceSn));
  const [, setTick] = useState(0);

  // Re-render every 10s to update relative timestamps
  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 10000);
    return () => clearInterval(interval);
  }, []);

  if (!update) {
    return (
      <Card>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-gray-900 dark:text-gray-100">{deviceName}</h4>
            <Badge variant="info">Waiting...</Badge>
          </div>
          <p className="text-sm text-gray-400">{deviceSn}</p>
          <Skeleton className="h-4 w-full" />
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-gray-100">{deviceName}</h4>
            <p className="text-xs text-gray-400">{deviceSn}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={update.source === 'mqtt' ? 'success' : 'info'}>
              {update.source.toUpperCase()}
            </Badge>
            <Badge variant={update.gridConnected ? 'success' : 'error'}>
              {update.gridConnected ? 'Grid On' : 'Grid Off'}
            </Badge>
          </div>
        </div>

        {/* Battery bar */}
        <div>
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="text-gray-600 dark:text-gray-400">Battery</span>
            <span className="font-semibold text-gray-900 dark:text-gray-100">
              {formatBattery(update.batteryPercent)}
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
            <div
              className={`h-full rounded-full transition-all duration-500 ${getBatteryBgColor(update.batteryPercent)}`}
              style={{ width: `${Math.min(100, Math.max(0, update.batteryPercent))}%` }}
            />
          </div>
        </div>

        {/* Power readings */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-green-50 p-3 dark:bg-green-900/20">
            <div className="flex items-center gap-1.5">
              <svg className="h-4 w-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              <span className="text-xs text-green-700 dark:text-green-400">Input</span>
            </div>
            <p className="mt-1 text-lg font-bold text-green-700 dark:text-green-400">
              {formatWatts(update.inputWatts)}
            </p>
          </div>
          <div className="rounded-lg bg-orange-50 p-3 dark:bg-orange-900/20">
            <div className="flex items-center gap-1.5">
              <svg className="h-4 w-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
              </svg>
              <span className="text-xs text-orange-700 dark:text-orange-400">Output</span>
            </div>
            <p className="mt-1 text-lg font-bold text-orange-700 dark:text-orange-400">
              {formatWatts(update.outputWatts)}
            </p>
          </div>
        </div>

        {/* Timestamp */}
        <p className="text-xs text-gray-400">
          Last update: {formatRelativeTime(update.recordedAt)}
        </p>
      </div>
    </Card>
  );
}
