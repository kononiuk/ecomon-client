'use client';

import { useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useMonitorStatus } from '@/hooks/useMonitorStatus';
import { useDeviceStream } from '@/hooks/useDeviceStream';
import { useDevices } from '@/hooks/useDevices';
import { useHistory } from '@/hooks/useHistory';
import { useDeviceStore } from '@/store/device-store';
import { apiClient } from '@/lib/api-client';
import { exportToCsv } from '@/lib/csv-export';
import { DeviceStatusCard } from '@/components/device/DeviceStatusCard';
import { ConnectionStatus } from '@/components/device/ConnectionStatus';
import { BatteryChart } from '@/components/charts/BatteryChart';
import { PowerChart } from '@/components/charts/PowerChart';
import { TimeRangeSelector, getTimeRange } from '@/components/charts/TimeRangeSelector';
import { Button, Card, Spinner } from '@/components/ui';
import { toast } from '@/components/ui/Toast';

export default function MonitoringPage() {
  const queryClient = useQueryClient();
  const { data: monitorStatus, isLoading: statusLoading } = useMonitorStatus();
  const { data: devices } = useDevices();
  const clearUpdates = useDeviceStore((s) => s.clearUpdates);
  const updateHistory = useDeviceStore((s) => s.updateHistory);

  const isMonitoring = monitorStatus?.isRunning ?? false;
  const monitoredDeviceSns = monitorStatus?.devices;

  // Charts state
  const [activeTab, setActiveTab] = useState<'live' | 'history'>('live');
  const [selectedHistoryDevice, setSelectedHistoryDevice] = useState<string>('');
  const [timeRange, setTimeRange] = useState('1h');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  // Snapshot the time range only when user changes it or switches to history tab,
  // so we don't regenerate new ISO strings on every render.
  const [snappedRange, setSnappedRange] = useState<{ from?: string; to?: string }>(() => getTimeRange('1h'));

  const handleTimeRangeChange = useCallback((range: string) => {
    setTimeRange(range);
    if (range !== 'custom') {
      setSnappedRange(getTimeRange(range));
    }
  }, []);

  const handleCustomFromChange = useCallback((value: string) => {
    setCustomFrom(value);
    setSnappedRange((prev) => ({ ...prev, from: value ? new Date(value).toISOString() : undefined }));
  }, []);

  const handleCustomToChange = useCallback((value: string) => {
    setCustomTo(value);
    setSnappedRange((prev) => ({ ...prev, to: value ? new Date(value).toISOString() : undefined }));
  }, []);

  const handleSwitchToHistory = useCallback(() => {
    setActiveTab('history');
    // Refresh the time range snapshot when switching to the history tab
    if (timeRange !== 'custom') {
      setSnappedRange(getTimeRange(timeRange));
    }
  }, [timeRange]);

  const historyDevice = selectedHistoryDevice || monitoredDeviceSns?.[0] || '';

  const { data: historyData, isLoading: historyLoading } = useHistory({
    deviceSn: historyDevice,
    from: snappedRange.from,
    to: snappedRange.to,
    limit: 200,
    enabled: activeTab === 'history',
  });

  // Only connect SSE when monitoring is running
  const { disconnect } = useDeviceStream(isMonitoring ? monitoredDeviceSns : undefined);

  const stopMonitoring = useMutation({
    mutationFn: () => apiClient.stopMonitoring(),
    onSuccess: () => {
      disconnect();
      clearUpdates();
      queryClient.invalidateQueries({ queryKey: ['monitor-status'] });
      toast('Monitoring stopped', 'success');
    },
    onError: (err: Error) => {
      toast(err.message || 'Failed to stop monitoring', 'error');
    },
  });

  const startMonitoring = useMutation({
    mutationFn: () => apiClient.startMonitoring(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['monitor-status'] });
      toast('Monitoring started', 'success');
    },
    onError: (err: Error) => {
      toast(err.message || 'Failed to start monitoring', 'error');
    },
  });

  // Build a map from SN to device name
  const deviceNameMap = useMemo(() => {
    const map = new Map<string, string>();
    devices?.forEach((d) => map.set(d.sn, d.deviceName));
    return map;
  }, [devices]);

  if (statusLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isMonitoring) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="mb-6 rounded-full bg-gray-100 p-6 dark:bg-gray-800">
          <svg className="h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">No Active Monitoring</h2>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Start monitoring your devices to see real-time data.
        </p>
        <div className="mt-6 flex gap-3">
          <Button onClick={() => startMonitoring.mutate()} isLoading={startMonitoring.isPending}>
            Start Monitoring All
          </Button>
          <Link href="/devices">
            <Button variant="secondary">Go to Devices</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Monitoring</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {monitoredDeviceSns?.length ?? 0} device{(monitoredDeviceSns?.length ?? 0) !== 1 ? 's' : ''} monitored
            {monitorStatus?.startedAt && (
              <> &middot; Since {new Date(monitorStatus.startedAt).toLocaleTimeString()}</>
            )}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ConnectionStatus />
          <Button
            variant="danger"
            size="sm"
            onClick={() => stopMonitoring.mutate()}
            isLoading={stopMonitoring.isPending}
          >
            Stop Monitoring
          </Button>
        </div>
      </div>

      {/* Device Status Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {monitoredDeviceSns?.map((sn) => (
          <DeviceStatusCard
            key={sn}
            deviceSn={sn}
            deviceName={deviceNameMap.get(sn) || sn}
          />
        ))}
      </div>

      {/* Charts Section */}
      <div>
        {/* Tab Switcher */}
        <div className="mb-4 flex items-center gap-4 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('live')}
            className={`border-b-2 pb-2 text-sm font-medium transition-colors ${
              activeTab === 'live'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
            }`}
          >
            Live Charts
          </button>
          <button
            onClick={handleSwitchToHistory}
            className={`border-b-2 pb-2 text-sm font-medium transition-colors ${
              activeTab === 'history'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
            }`}
          >
            Historical Data
          </button>
        </div>

        {activeTab === 'live' && (
          <div className="space-y-4">
            {monitoredDeviceSns?.map((sn) => {
              const history = updateHistory.get(sn) || [];
              return (
                <Card key={sn} title={`${deviceNameMap.get(sn) || sn} — Live`}>
                  <div className="grid gap-4 lg:grid-cols-2">
                    <div>
                      <h5 className="mb-2 text-sm font-medium text-gray-600 dark:text-gray-400">Battery Level</h5>
                      <BatteryChart data={history} height={200} />
                    </div>
                    <div>
                      <h5 className="mb-2 text-sm font-medium text-gray-600 dark:text-gray-400">Power (Input / Output)</h5>
                      <PowerChart data={history} height={200} />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {activeTab === 'history' && (
          <Card>
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Device:</label>
                  <select
                    value={historyDevice}
                    onChange={(e) => setSelectedHistoryDevice(e.target.value)}
                    className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800"
                  >
                    {monitoredDeviceSns?.map((sn) => (
                      <option key={sn} value={sn}>
                        {deviceNameMap.get(sn) || sn}
                      </option>
                    ))}
                  </select>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    if (historyData && historyData.length > 0) {
                      exportToCsv(historyData, `ecomon-${historyDevice}-${timeRange}.csv`);
                    }
                  }}
                  disabled={!historyData || historyData.length === 0}
                >
                  Export CSV
                </Button>
              </div>

              <TimeRangeSelector
                value={timeRange}
                onChange={handleTimeRangeChange}
                customFrom={customFrom}
                customTo={customTo}
                onCustomFromChange={handleCustomFromChange}
                onCustomToChange={handleCustomToChange}
              />

              {historyLoading ? (
                <div className="flex items-center justify-center py-10">
                  <Spinner />
                </div>
              ) : (
                <div className="grid gap-4 lg:grid-cols-2">
                  <div>
                    <h5 className="mb-2 text-sm font-medium text-gray-600 dark:text-gray-400">Battery Level</h5>
                    <BatteryChart data={historyData || []} height={250} />
                  </div>
                  <div>
                    <h5 className="mb-2 text-sm font-medium text-gray-600 dark:text-gray-400">Power (Input / Output)</h5>
                    <PowerChart data={historyData || []} height={250} />
                  </div>
                </div>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
