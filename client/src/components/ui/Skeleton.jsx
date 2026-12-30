export function Skeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`zf-skeleton squircle-sm ${className}`}
    />
  );
}

export function CourseCardSkeleton() {
  return (
    <div className="squircle-lg border border-[#E5E7EB] bg-white p-3 shadow-[var(--shadow-card)]">
      <div className="zf-skeleton mb-3 aspect-[8/13] w-full rounded-[20px] [corner-shape:squircle]" />
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-3.5 w-16" />
        <Skeleton className="h-5 w-12" />
      </div>
      <Skeleton className="mt-2 h-5 w-3/4" />
      <Skeleton className="mt-4 h-8 w-full" />
    </div>
  );
}
