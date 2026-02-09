import { EventSourcePolyfill } from 'event-source-polyfill';
import type { DeviceUpdate, SSEConnectionStatus } from '@/types/api';

const BASE_RECONNECT_DELAY = Number(process.env.NEXT_PUBLIC_SSE_RECONNECT_DELAY) || 1000;
const MAX_RECONNECT_DELAY = 30000;

export class SSEClient {
  private eventSource: EventSourcePolyfill | null = null;
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private devices: string[] | undefined;

  constructor(
    private streamUrl: string,
    private getAccessToken: () => string | null,
    private onUpdate: (update: DeviceUpdate) => void,
    private onStatusChange: (status: SSEConnectionStatus) => void,
    private onAuthError: () => Promise<string | null>,
  ) {}

  connect(devices?: string[]) {
    this.devices = devices;
    this.disconnect(false);

    const token = this.getAccessToken();
    if (!token) {
      this.onStatusChange('error');
      return;
    }

    const params = devices?.length ? `?devices=${devices.join(',')}` : '';
    const url = `${this.streamUrl}${params}`;

    this.onStatusChange('connecting');

    this.eventSource = new EventSourcePolyfill(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      heartbeatTimeout: 120000,
    });

    this.eventSource.onopen = () => {
      this.reconnectAttempts = 0;
      this.onStatusChange('connected');
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (this.eventSource as any).addEventListener('device-update', (event: any) => {
      try {
        const data: DeviceUpdate = JSON.parse(event.data);
        this.onUpdate(data);
      } catch (e) {
        console.error('Failed to parse SSE event:', e);
      }
    });

    this.eventSource.onerror = () => {
      this.onStatusChange('error');
      this.closeEventSource();
      this.scheduleReconnect();
    };
  }

  disconnect(updateStatus = true) {
    this.clearReconnectTimer();
    this.closeEventSource();
    if (updateStatus) {
      this.onStatusChange('disconnected');
    }
  }

  private closeEventSource() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
  }

  private clearReconnectTimer() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private scheduleReconnect() {
    this.clearReconnectTimer();

    const delay = Math.min(
      BASE_RECONNECT_DELAY * Math.pow(2, this.reconnectAttempts),
      MAX_RECONNECT_DELAY,
    );
    this.reconnectAttempts++;

    this.reconnectTimer = setTimeout(async () => {
      try {
        // Try refreshing the token in case it expired
        const newToken = await this.onAuthError();
        if (!newToken) {
          this.onStatusChange('disconnected');
          return;
        }
        this.connect(this.devices);
      } catch {
        this.onStatusChange('error');
        this.scheduleReconnect();
      }
    }, delay);
  }

  get isConnected(): boolean {
    return this.eventSource?.readyState === EventSource.OPEN;
  }
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3030';

export function createSSEClient(
  getAccessToken: () => string | null,
  onUpdate: (update: DeviceUpdate) => void,
  onStatusChange: (status: SSEConnectionStatus) => void,
  onAuthError: () => Promise<string | null>,
): SSEClient {
  return new SSEClient(
    `${API_URL}/ecoflow/monitor/stream`,
    getAccessToken,
    onUpdate,
    onStatusChange,
    onAuthError,
  );
}
