'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import type { DeviceUpdate } from '@/types/api';
import { format } from 'date-fns';

interface BatteryChartProps {
  data: DeviceUpdate[];
  height?: number;
}

export function BatteryChart({ data, height = 250 }: BatteryChartProps) {
  const chartData = data.map((d) => ({
    time: new Date(d.recordedAt).getTime(),
    battery: d.batteryPercent,
  }));

  if (chartData.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-dashed border-gray-300 dark:border-gray-600" style={{ height }}>
        <p className="text-sm text-gray-400">No battery data available</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
        <XAxis
          dataKey="time"
          type="number"
          domain={['dataMin', 'dataMax']}
          tickFormatter={(ts) => format(new Date(ts), 'HH:mm')}
          stroke="#9CA3AF"
          fontSize={12}
        />
        <YAxis
          domain={[0, 100]}
          stroke="#9CA3AF"
          fontSize={12}
          tickFormatter={(v) => `${v}%`}
        />
        <Tooltip
          labelFormatter={(ts) => format(new Date(ts as number), 'MMM d, HH:mm:ss')}
          formatter={(value) => [`${value}%`, 'Battery']}
          contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
          labelStyle={{ color: '#9CA3AF' }}
          itemStyle={{ color: '#10B981' }}
        />
        <ReferenceLine y={20} stroke="#EF4444" strokeDasharray="3 3" label={{ value: '20%', fill: '#EF4444', fontSize: 11 }} />
        <Line
          type="monotone"
          dataKey="battery"
          stroke="#10B981"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: '#10B981' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
