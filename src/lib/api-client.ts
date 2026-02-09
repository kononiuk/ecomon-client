import { useAuthStore } from '@/store/auth-store';
import type {
  AuthResponse,
  DeviceListResponse,
  DeviceUpdate,
  HistoryQuery,
  MonitorStatus,
} from '@/types/api';
import { parseJwtExpiry } from '@/lib/utils';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3030';
const TOKEN_REFRESH_BUFFER = Number(process.env.NEXT_PUBLIC_TOKEN_REFRESH_BUFFER) || 60000;

class ApiClient {
  private refreshPromise: Promise<AuthResponse> | null = null;
  private refreshTimer: ReturnType<typeof setTimeout> | null = null;

  private getAuthState() {
    return useAuthStore.getState();
  }

  private async request<T>(
    path: string,
    options: RequestInit = {},
    retry = true,
  ): Promise<T> {
    const { accessToken } = this.getAuthState();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };

    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`;
    }

    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });

    if (response.status === 401 && retry) {
      try {
        await this.refreshAccessToken();
        return this.request<T>(path, options, false);
      } catch {
        this.getAuthState().logout();
        throw new Error('Session expired');
      }
    }

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new ApiError(response.status, body.message || response.statusText, body);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json();
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const data = await this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }, false);

    this.getAuthState().setTokens(data.accessToken, data.refreshToken, data.user);
    this.scheduleTokenRefresh(data.accessToken);
    return data;
  }

  async register(email: string, password: string): Promise<AuthResponse> {
    const data = await this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }, false);

    this.getAuthState().setTokens(data.accessToken, data.refreshToken, data.user);
    this.scheduleTokenRefresh(data.accessToken);
    return data;
  }

  async refreshAccessToken(): Promise<AuthResponse> {
    // Singleton pattern: if a refresh is already in-flight, reuse it
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    const { refreshToken } = this.getAuthState();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    this.refreshPromise = fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error('Token refresh failed');
        }
        return res.json() as Promise<AuthResponse>;
      })
      .then((data) => {
        this.getAuthState().setTokens(data.accessToken, data.refreshToken, data.user);
        this.scheduleTokenRefresh(data.accessToken);
        return data;
      })
      .finally(() => {
        this.refreshPromise = null;
      });

    return this.refreshPromise;
  }

  scheduleTokenRefresh(accessToken: string) {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
    }

    const expiryMs = parseJwtExpiry(accessToken);
    if (!expiryMs) return;

    const delay = expiryMs - Date.now() - TOKEN_REFRESH_BUFFER;
    if (delay <= 0) {
      this.refreshAccessToken().catch(() => {});
      return;
    }

    this.refreshTimer = setTimeout(() => {
      this.refreshAccessToken().catch(() => {});
    }, delay);
  }

  clearRefreshTimer() {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  async storeCredentials(accessKey: string, secretKey: string, label: string): Promise<void> {
    await this.request('/ecoflow/credentials', {
      method: 'POST',
      body: JSON.stringify({ accessKey, secretKey, label }),
    });
  }

  async deleteCredentials(): Promise<void> {
    await this.request('/ecoflow/credentials', { method: 'DELETE' });
  }

  async getDevices(): Promise<DeviceListResponse> {
    return this.request<DeviceListResponse>('/ecoflow/devices');
  }

  async startMonitoring(devices?: string[]): Promise<void> {
    await this.request('/ecoflow/monitor/start', {
      method: 'POST',
      body: JSON.stringify({ devices }),
    });
  }

  async stopMonitoring(): Promise<void> {
    await this.request('/ecoflow/monitor/stop', { method: 'DELETE' });
  }

  async getMonitorStatus(): Promise<MonitorStatus> {
    return this.request<MonitorStatus>('/ecoflow/monitor/status');
  }

  async getHistory(query: HistoryQuery): Promise<DeviceUpdate[]> {
    const params = new URLSearchParams({ deviceSn: query.deviceSn });
    if (query.from) params.set('from', query.from);
    if (query.to) params.set('to', query.to);
    if (query.limit) params.set('limit', String(query.limit));

    return this.request<DeviceUpdate[]>(`/ecoflow/monitor/history?${params.toString()}`);
  }

  getStreamUrl(devices?: string[]): string {
    const params = devices?.length ? `?devices=${devices.join(',')}` : '';
    return `${API_URL}/ecoflow/monitor/stream${params}`;
  }

  getAccessToken(): string | null {
    return this.getAuthState().accessToken;
  }
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const apiClient = new ApiClient();
