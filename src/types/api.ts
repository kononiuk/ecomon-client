export interface User {
  id: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface EcoFlowCredentials {
  accessKey: string;
  secretKey: string;
  label: string;
}

export interface Device {
  sn: string;
  deviceName: string;
  online: number;
  bindTime: number;
}

export interface DeviceListResponse {
  data: Device[];
}

export interface MonitorStatus {
  id: string;
  userId: string;
  isRunning: boolean;
  devices: string[];
  startedAt: string;
  stoppedAt: string | null;
}

export interface DeviceUpdate {
  id: string;
  deviceSn: string;
  source: 'rest' | 'mqtt';
  batteryPercent: number;
  inputWatts: number;
  outputWatts: number;
  gridConnected: boolean;
  recordedAt: string;
  rawSnapshot: Record<string, unknown>;
}

export interface HistoryQuery {
  deviceSn: string;
  from?: string;
  to?: string;
  limit?: number;
}

export interface NotificationPreferences {
  lowBattery: boolean;
  gridDisconnect: boolean;
  deviceOffline: boolean;
  highPowerConsumption: boolean;
  soundEnabled: boolean;
}

export type SSEConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';
