'use client';

import { cn } from '@/lib/utils';
import { Badge, Card } from '@/components/ui';
import type { Device } from '@/types/api';

interface DeviceCardProps {
  device: Device;
  isSelected: boolean;
  onToggle: () => void;
}

export function DeviceCard({ device, isSelected, onToggle }: DeviceCardProps) {
  const isOnline = device.online === 1;

  return (
    <Card
      className={cn(
        'cursor-pointer transition-all hover:shadow-md',
        isSelected && 'ring-2 ring-blue-500',
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-gray-900 dark:text-gray-100">{device.deviceName}</h4>
            <Badge variant={isOnline ? 'success' : 'error'}>
              {isOnline ? 'Online' : 'Offline'}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">SN: {device.sn}</p>
          {device.bindTime > 0 && (
            <p className="mt-1 text-xs text-gray-400">
              Bound: {new Date(device.bindTime * 1000).toLocaleDateString()}
            </p>
          )}
        </div>
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggle}
          className="mt-1 h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    </Card>
  );
}
