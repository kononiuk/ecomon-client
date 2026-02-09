'use client';

import { useAuth } from '@/hooks/useAuth';
import { useDeleteCredentials } from '@/hooks/useCredentials';
import { useDeviceStore } from '@/store/device-store';
import { Button, Card } from '@/components/ui';
import type { NotificationPreferences } from '@/types/api';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const deleteCredentials = useDeleteCredentials();
  const notificationPreferences = useDeviceStore((s) => s.notificationPreferences);
  const setNotificationPreferences = useDeviceStore((s) => s.setNotificationPreferences);

  function updatePref(key: keyof NotificationPreferences, value: boolean) {
    setNotificationPreferences({ ...notificationPreferences, [key]: value });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>

      <Card title="EcoFlow Credentials">
        <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
          Manage your EcoFlow API credentials.
        </p>
        <Button
          variant="danger"
          size="sm"
          onClick={() => {
            if (confirm('Delete your EcoFlow credentials? You will need to re-enter them.')) {
              deleteCredentials.mutate();
            }
          }}
          isLoading={deleteCredentials.isPending}
        >
          Delete Credentials
        </Button>
      </Card>

      <Card title="Notification Preferences">
        <div className="space-y-3">
          {([
            ['lowBattery', 'Low Battery Alert', 'Notify when battery drops below 20%'],
            ['gridDisconnect', 'Grid Disconnect', 'Notify when AC grid is disconnected'],
            ['deviceOffline', 'Device Offline', 'Notify when a device goes offline'],
            ['highPowerConsumption', 'High Power Consumption', 'Notify when output exceeds 2000W'],
            ['soundEnabled', 'Sound Alerts', 'Play a sound with notifications'],
          ] as [keyof NotificationPreferences, string, string][]).map(([key, label, description]) => (
            <label key={key} className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={notificationPreferences[key]}
                onChange={(e) => updatePref(key, e.target.checked)}
                className="mt-0.5 h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{label}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{description}</p>
              </div>
            </label>
          ))}
        </div>
      </Card>

      <Card title="Account">
        <div className="space-y-3">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{user?.email}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Role</p>
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{user?.role}</p>
          </div>
          <Button variant="danger" onClick={logout}>
            Sign Out
          </Button>
        </div>
      </Card>
    </div>
  );
}
