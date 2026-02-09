'use client';

import { cn } from '@/lib/utils';

const PRESETS = [
  { label: '1h', hours: 1 },
  { label: '6h', hours: 6 },
  { label: '24h', hours: 24 },
  { label: '7d', hours: 168 },
] as const;

interface TimeRangeSelectorProps {
  value: string;
  onChange: (range: string) => void;
  customFrom?: string;
  customTo?: string;
  onCustomFromChange?: (value: string) => void;
  onCustomToChange?: (value: string) => void;
}

export function TimeRangeSelector({
  value,
  onChange,
  customFrom,
  customTo,
  onCustomFromChange,
  onCustomToChange,
}: TimeRangeSelectorProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {PRESETS.map((preset) => (
        <button
          key={preset.label}
          onClick={() => onChange(preset.label)}
          className={cn(
            'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
            value === preset.label
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700',
          )}
        >
          {preset.label}
        </button>
      ))}
      <button
        onClick={() => onChange('custom')}
        className={cn(
          'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
          value === 'custom'
            ? 'bg-blue-600 text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700',
        )}
      >
        Custom
      </button>
      {value === 'custom' && (
        <div className="flex items-center gap-2">
          <input
            type="datetime-local"
            value={customFrom || ''}
            onChange={(e) => onCustomFromChange?.(e.target.value)}
            className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800"
          />
          <span className="text-sm text-gray-500">to</span>
          <input
            type="datetime-local"
            value={customTo || ''}
            onChange={(e) => onCustomToChange?.(e.target.value)}
            className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800"
          />
        </div>
      )}
    </div>
  );
}

export function getTimeRange(range: string, customFrom?: string, customTo?: string) {
  if (range === 'custom') {
    return {
      from: customFrom ? new Date(customFrom).toISOString() : undefined,
      to: customTo ? new Date(customTo).toISOString() : undefined,
    };
  }

  const preset = PRESETS.find((p) => p.label === range);
  if (!preset) return {};

  const to = new Date();
  const from = new Date(to.getTime() - preset.hours * 60 * 60 * 1000);
  return { from: from.toISOString(), to: to.toISOString() };
}
