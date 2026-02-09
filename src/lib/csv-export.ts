import type { DeviceUpdate } from '@/types/api';

export function exportToCsv(data: DeviceUpdate[], filename: string = 'ecomon-export.csv') {
  const headers = [
    'Device SN',
    'Battery %',
    'Input Watts',
    'Output Watts',
    'Grid Connected',
    'Source',
    'Recorded At',
  ];

  const rows = data.map((d) => [
    d.deviceSn,
    String(d.batteryPercent),
    String(d.inputWatts),
    String(d.outputWatts),
    d.gridConnected ? 'Yes' : 'No',
    d.source,
    d.recordedAt,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
