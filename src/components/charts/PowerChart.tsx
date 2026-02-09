'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { DeviceUpdate } from '@/types/api';
import { format } from 'date-fns';
import { formatWatts } from '@/lib/utils';

interface PowerChartProps {
  data: DeviceUpdate[];
  height?: number;
}

export function PowerChart({ data, height = 250 }: PowerChartProps) {
  const chartData = data.map((d) => ({
    time: new Date(d.recordedAt).getTime(),
    input: d.inputWatts,
    output: d.outputWatts,
  }));

  if (chartData.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-dashed border-gray-300 dark:border-gray-600" style={{ height }}>
        <p className="text-sm text-gray-400">No power data available</p>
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
          stroke="#9CA3AF"
          fontSize={12}
          tickFormatter={(v) => formatWatts(v)}
        />
        <Tooltip
          labelFormatter={(ts) => format(new Date(ts as number), 'MMM d, HH:mm:ss')}
          formatter={(value, name) => [
            formatWatts(value as number),
            name === 'input' ? 'Input Power' : 'Output Power',
          ]}
          contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
          labelStyle={{ color: '#9CA3AF' }}
        />
        <Legend
          formatter={(value) => (value === 'input' ? 'Input Power' : 'Output Power')}
        />
        <Line
          type="monotone"
          dataKey="input"
          stroke="#3B82F6"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: '#3B82F6' }}
        />
        <Line
          type="monotone"
          dataKey="output"
          stroke="#F59E0B"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: '#F59E0B' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
