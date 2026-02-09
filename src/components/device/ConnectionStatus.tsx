'use client';

import { useDeviceStore } from '@/store/device-store';
import { cn } from '@/lib/utils';

const statusConfig = {
  connected: {
    dot: 'bg-green-500',
    text: 'Live',
    textColor: 'text-green-700 dark:text-green-400',
    bg: 'bg-green-50 dark:bg-green-900/20',
    border: 'border-green-200 dark:border-green-800',
  },
  connecting: {
    dot: 'bg-amber-500 animate-pulse',
    text: 'Connecting...',
    textColor: 'text-amber-700 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-900/20',
    border: 'border-amber-200 dark:border-amber-800',
  },
  disconnected: {
    dot: 'bg-gray-400',
    text: 'Disconnected',
    textColor: 'text-gray-600 dark:text-gray-400',
    bg: 'bg-gray-50 dark:bg-gray-800',
    border: 'border-gray-200 dark:border-gray-700',
  },
  error: {
    dot: 'bg-red-500 animate-pulse',
    text: 'Connection error — retrying...',
    textColor: 'text-red-700 dark:text-red-400',
    bg: 'bg-red-50 dark:bg-red-900/20',
    border: 'border-red-200 dark:border-red-800',
  },
};

export function ConnectionStatus() {
  const connectionStatus = useDeviceStore((s) => s.connectionStatus);
  const config = statusConfig[connectionStatus];

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium',
        config.bg,
        config.border,
        config.textColor,
      )}
    >
      <span className={cn('h-2 w-2 rounded-full', config.dot)} />
      {config.text}
    </div>
  );
}
