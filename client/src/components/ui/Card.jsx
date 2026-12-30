export function Card({ children, className = '', padding = 'p-6', ...props }) {
  return (
    <div
      className={`squircle-lg border border-[#E5E7EB] bg-white shadow-[var(--shadow-card)] transition-[transform,box-shadow] duration-[160ms] ease-[var(--ease-out)] ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
