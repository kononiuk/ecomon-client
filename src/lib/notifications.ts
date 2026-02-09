import type { DeviceUpdate, NotificationPreferences } from '@/types/api';

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    return 'denied';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  return Notification.requestPermission();
}

export function sendNotification(
  title: string,
  body: string,
  options?: { icon?: string; tag?: string },
) {
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return;
  }
  new Notification(title, {
    body,
    icon: options?.icon || '/favicon.ico',
    tag: options?.tag,
  });
}

export function checkAndNotify(
  update: DeviceUpdate,
  previousUpdate: DeviceUpdate | undefined,
  prefs: NotificationPreferences,
) {
  // Low battery alert
  if (prefs.lowBattery) {
    if (
      update.batteryPercent < 20 &&
      (!previousUpdate || previousUpdate.batteryPercent >= 20)
    ) {
      sendNotification(
        'Low Battery Warning',
        `${update.deviceSn}: Battery at ${update.batteryPercent}%`,
        { tag: `low-battery-${update.deviceSn}` },
      );
      if (prefs.soundEnabled) playAlertSound();
    }
  }

  // Grid disconnect alert
  if (prefs.gridDisconnect) {
    if (
      !update.gridConnected &&
      (!previousUpdate || previousUpdate.gridConnected)
    ) {
      sendNotification(
        'Grid Disconnected',
        `${update.deviceSn}: AC grid connection lost`,
        { tag: `grid-disconnect-${update.deviceSn}` },
      );
      if (prefs.soundEnabled) playAlertSound();
    }
  }

  // High power consumption alert
  if (prefs.highPowerConsumption) {
    if (
      update.outputWatts > 2000 &&
      (!previousUpdate || previousUpdate.outputWatts <= 2000)
    ) {
      sendNotification(
        'High Power Consumption',
        `${update.deviceSn}: Output at ${update.outputWatts}W`,
        { tag: `high-power-${update.deviceSn}` },
      );
      if (prefs.soundEnabled) playAlertSound();
    }
  }
}

function playAlertSound() {
  try {
    const audioCtx = new AudioContext();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);

    oscillator.start(audioCtx.currentTime);
    oscillator.stop(audioCtx.currentTime + 0.5);
  } catch {
    // Audio playback failed, ignore silently
  }
}
