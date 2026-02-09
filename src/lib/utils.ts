import { clsx, type ClassValue } from 'clsx';
import { formatDistanceToNow } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatWatts(watts: number): string {
  if (watts >= 1000) {
    return `${(watts / 1000).toFixed(1)} kW`;
  }
  return `${Math.round(watts)} W`;
}

export function formatBattery(percent: number): string {
  return `${Math.round(percent)}%`;
}

export function formatRelativeTime(isoDate: string): string {
  return formatDistanceToNow(new Date(isoDate), { addSuffix: true });
}

export function getBatteryColor(percent: number): string {
  if (percent > 50) return 'text-green-500';
  if (percent > 20) return 'text-amber-500';
  return 'text-red-500';
}

export function getBatteryBgColor(percent: number): string {
  if (percent > 50) return 'bg-green-500';
  if (percent > 20) return 'bg-amber-500';
  return 'bg-red-500';
}

export function getGridStatusColor(connected: boolean): string {
  return connected ? 'text-green-500' : 'text-red-500';
}

export function parseJwtExpiry(token: string): number {
  try {
    const payload = token.split('.')[1];
    const decoded = JSON.parse(atob(payload));
    return decoded.exp * 1000; // convert to milliseconds
  } catch {
    return 0;
  }
}
