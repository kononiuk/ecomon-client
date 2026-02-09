import { Skeleton } from '@/components/ui';

export default function DevicesLoading() {
  return (
    <div>
      <Skeleton className="mb-6 h-8 w-48" />
      <Skeleton className="mb-4 h-5 w-64" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
