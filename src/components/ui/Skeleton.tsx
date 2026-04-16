export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-borderDefault/60 ${className}`}
      aria-hidden
    />
  );
}
