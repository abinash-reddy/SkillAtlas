export function SkeletonCard({ className = "h-32" }: { className?: string }) {
  return (
    <div
      className={`glass-card rounded-2xl animate-pulse bg-gradient-to-r from-[#EFECE4] via-[#F7F5F0] to-[#EFECE4] ${className}`}
    />
  );
}

export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="h-9 w-64 rounded-xl bg-[#EAE6DC] animate-pulse" />
      <div className="h-4 w-96 max-w-full rounded-lg bg-[#EFECE4] animate-pulse" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
        <SkeletonCard className="h-28" />
        <SkeletonCard className="h-28" />
        <SkeletonCard className="h-28" />
        <SkeletonCard className="h-28" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SkeletonCard className="h-80" />
        <SkeletonCard className="h-80" />
      </div>
    </div>
  );
}
