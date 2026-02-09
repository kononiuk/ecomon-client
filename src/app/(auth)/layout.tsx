import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 dark:bg-slate-900">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">EcoMon</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Device Monitoring Dashboard</p>
      </div>
      {children}
    </div>
  );
}
