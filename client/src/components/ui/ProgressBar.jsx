export function ProgressBar({ value = 0, className = '' }) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB] ${className}`}
    >
      <div
        className="h-full rounded-full bg-[#2F6BFF] transition-all duration-300"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
