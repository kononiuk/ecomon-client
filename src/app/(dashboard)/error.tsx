'use client';

import { Button, Card } from '@/components/ui';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex items-center justify-center py-20">
      <Card className="max-w-md text-center">
        <h2 className="mb-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
          Something went wrong
        </h2>
        <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
          {error.message || 'An unexpected error occurred while loading the dashboard'}
        </p>
        <Button onClick={reset}>Try Again</Button>
      </Card>
    </div>
  );
}
