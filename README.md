# EcoMon Client

Real-time EcoFlow device monitoring dashboard built with Next.js. Consumes device status updates from the EcoMon backend via Server-Sent Events (SSE).

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4
- **State**: Zustand (auth + device stores)
- **Data Fetching**: TanStack Query (React Query)
- **SSE**: event-source-polyfill (custom header support)
- **Charts**: Recharts
- **Utilities**: date-fns, clsx

## Prerequisites

- Node.js 20+
- EcoMon backend running on `http://localhost:3030`

## Getting Started

```bash
# Install dependencies
npm install

# Copy env file and adjust if needed
cp .env.example .env.local

# Start dev server (runs on port 3060)
npm run dev
```

Open [http://localhost:3060](http://localhost:3060).

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:3030` | Backend API base URL |
| `NEXT_PUBLIC_SSE_RECONNECT_DELAY` | `1000` | Base SSE reconnect delay (ms) |
| `NEXT_PUBLIC_TOKEN_REFRESH_BUFFER` | `60000` | Refresh JWT this many ms before expiry |

## Features

### Authentication
- Login / Register forms with validation
- JWT access token (15min) + refresh token (7 days)
- Automatic proactive token refresh before expiry
- Protected routes with redirect to login

### EcoFlow Credentials
- Secure credential input form (access key + secret key)
- Backend handles encryption at rest
- Delete and re-enter flow

### Device Management
- Device listing with online/offline status badges
- Multi-select devices for monitoring
- Start / stop monitoring controls

### Real-Time Monitoring
- SSE connection to backend stream endpoint
- Live connection status indicator (Connected / Connecting / Error / Disconnected)
- Auto-reconnect with exponential backoff (1s, 2s, 4s, 8s... max 30s)
- Token-aware reconnection (refreshes JWT on 401)
- Device status cards showing:
  - Battery percentage with color-coded progress bar
  - Input / output power in watts
  - Grid connection status
  - Data source (REST / MQTT)
  - Relative timestamp of last update

### Charts & Historical Data
- Live charts: battery level and power trends from SSE stream
- Historical data: query backend with time range selector (1h / 6h / 24h / 7d / custom)
- Export data to CSV

### Notifications
- Browser notifications for: low battery (<20%), grid disconnect, high power (>2000W)
- Optional audio alert via Web Audio API
- Configurable preferences in Settings page

### UI / UX
- Responsive sidebar layout (collapses to hamburger on mobile)
- Loading skeletons for all data views
- Error boundaries at root and dashboard level
- Toast notification system
- Custom 404 page

## Project Structure

```
src/
├── app/
│   ├── (auth)/              # Login, register pages (centered layout)
│   ├── (dashboard)/         # Devices, monitoring, settings (sidebar layout)
│   ├── layout.tsx           # Root layout with providers
│   ├── page.tsx             # Redirect: / -> /devices or /login
│   ├── error.tsx            # Global error boundary
│   └── not-found.tsx        # 404 page
├── components/
│   ├── auth/                # AuthHydrator, LoginForm, RegisterForm, ProtectedRoute
│   ├── charts/              # BatteryChart, PowerChart, TimeRangeSelector
│   ├── device/              # DeviceCard, DeviceList, DeviceStatusCard, ConnectionStatus, CredentialsForm
│   └── ui/                  # Button, Input, Card, Badge, Spinner, Skeleton, Toast, ErrorBoundary
├── hooks/                   # useAuth, useDevices, useDeviceStream, useHistory, useMonitorStatus, useCredentials
├── lib/
│   ├── api-client.ts        # HTTP client with auto 401 retry + token refresh
│   ├── sse-client.ts        # SSE connection manager with reconnect logic
│   ├── notifications.ts     # Browser notification API wrapper
│   ├── csv-export.ts        # CSV export utility
│   └── utils.ts             # Formatting, class merging, JWT parsing
├── store/
│   ├── auth-store.ts        # Zustand: tokens, user, hydration
│   └── device-store.ts      # Zustand: real-time updates, history buffer, notification prefs
└── types/
    └── api.ts               # All TypeScript interfaces
```

## Architecture Decisions

- **event-source-polyfill** over native `EventSource`: required for `Authorization` header support on the SSE stream
- **Zustand** for auth and SSE state (persistent, not request/response); **TanStack Query** for API data (caching, refetch, stale-time)
- **SSE client as a class** with a thin React hook adapter: separates reconnection/backoff logic from component lifecycle
- **Proactive token refresh**: schedules a refresh 1 minute before JWT expiry rather than waiting for a 401
- **Rolling history buffer**: stores last 200 updates per device in Zustand for live charts without unbounded memory growth

## Scripts

```bash
npm run dev      # Start dev server on port 3060
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Backend API

The client expects the EcoMon backend at `NEXT_PUBLIC_API_URL`. Key endpoints:

| Method | Path | Description |
|---|---|---|
| POST | `/auth/login` | Login, returns JWT tokens |
| POST | `/auth/register` | Register new account |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/ecoflow/credentials` | Store EcoFlow API keys |
| DELETE | `/ecoflow/credentials` | Remove stored credentials |
| GET | `/ecoflow/devices` | List user's EcoFlow devices |
| POST | `/ecoflow/monitor/start` | Start device monitoring |
| DELETE | `/ecoflow/monitor/stop` | Stop monitoring |
| GET | `/ecoflow/monitor/status` | Current monitor state |
| GET | `/ecoflow/monitor/stream` | SSE real-time stream |
| GET | `/ecoflow/monitor/history` | Historical device data |

## Testing Integration

1. Start the EcoMon backend (`npm run start:dev` in backend repo)
2. Open `http://localhost:3060`
3. Register or login
4. Enter EcoFlow credentials
5. Select devices and start monitoring
6. Observe real-time SSE updates on the monitoring page
7. Switch to Historical Data tab to query past data
8. Test reconnection by restarting the backend
