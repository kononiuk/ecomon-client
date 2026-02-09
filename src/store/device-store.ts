'use client';

import { create } from 'zustand';
import type { DeviceUpdate, NotificationPreferences, SSEConnectionStatus } from '@/types/api';
import { checkAndNotify } from '@/lib/notifications';

const MAX_HISTORY_PER_DEVICE = 200;

const DEFAULT_NOTIFICATION_PREFS: NotificationPreferences = {
  lowBattery: true,
  gridDisconnect: true,
  deviceOffline: true,
  highPowerConsumption: false,
  soundEnabled: false,
};

interface DeviceState {
  deviceUpdates: Map<string, DeviceUpdate>;
  updateHistory: Map<string, DeviceUpdate[]>;
  connectionStatus: SSEConnectionStatus;
  selectedDevices: string[];
  notificationPreferences: NotificationPreferences;
  _prefsHydrated: boolean;
}

interface DeviceActions {
  addDeviceUpdate: (update: DeviceUpdate) => void;
  setConnectionStatus: (status: SSEConnectionStatus) => void;
  setSelectedDevices: (devices: string[]) => void;
  toggleDeviceSelection: (sn: string) => void;
  clearUpdates: () => void;
  setNotificationPreferences: (prefs: NotificationPreferences) => void;
  hydratePreferences: () => void;
}

export const useDeviceStore = create<DeviceState & DeviceActions>((set, get) => ({
  deviceUpdates: new Map(),
  updateHistory: new Map(),
  connectionStatus: 'disconnected',
  selectedDevices: [],
  notificationPreferences: DEFAULT_NOTIFICATION_PREFS,
  _prefsHydrated: false,

  hydratePreferences: () => {
    if (get()._prefsHydrated) return;
    if (typeof window === 'undefined') return;
    const stored = localStorage.getItem('notificationPreferences');
    if (stored) {
      try {
        set({ notificationPreferences: JSON.parse(stored), _prefsHydrated: true });
        return;
      } catch {
        // fall through to defaults
      }
    }
    set({ _prefsHydrated: true });
  },

  addDeviceUpdate: (update) => {
    const { deviceUpdates, updateHistory, notificationPreferences } = get();
    const previousUpdate = deviceUpdates.get(update.deviceSn);

    // Check notification thresholds
    if (typeof window !== 'undefined') {
      checkAndNotify(update, previousUpdate, notificationPreferences);
    }

    const newUpdates = new Map(deviceUpdates);
    newUpdates.set(update.deviceSn, update);

    const newHistory = new Map(updateHistory);
    const history = newHistory.get(update.deviceSn) || [];
    const updatedHistory = [...history, update].slice(-MAX_HISTORY_PER_DEVICE);
    newHistory.set(update.deviceSn, updatedHistory);

    set({ deviceUpdates: newUpdates, updateHistory: newHistory });
  },

  setConnectionStatus: (status) => set({ connectionStatus: status }),

  setSelectedDevices: (devices) => set({ selectedDevices: devices }),

  toggleDeviceSelection: (sn) => {
    const { selectedDevices } = get();
    if (selectedDevices.includes(sn)) {
      set({ selectedDevices: selectedDevices.filter((s) => s !== sn) });
    } else {
      set({ selectedDevices: [...selectedDevices, sn] });
    }
  },

  clearUpdates: () =>
    set({
      deviceUpdates: new Map(),
      updateHistory: new Map(),
      connectionStatus: 'disconnected',
    }),

  setNotificationPreferences: (prefs) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('notificationPreferences', JSON.stringify(prefs));
    }
    set({ notificationPreferences: prefs });
  },
}));
