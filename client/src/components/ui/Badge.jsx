export function Badge({ children, variant = 'neutral', className = '' }) {
  const variants = {
    neutral: 'bg-[#F7F8FA] text-[#4B5563] border border-[#E5E7EB]',
    primary: 'bg-[#2F6BFF]/10 text-[#2F6BFF]',
    orange: 'bg-[#FF7A1A]/10 text-[#FF7A1A]',
    yellow: 'bg-[#FFC531]/20 text-[#14142B]',
    success: 'bg-[#16A34A]/10 text-[#16A34A]',
    danger: 'bg-[#DC2626]/10 text-[#DC2626]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[10px] [corner-shape:squircle] px-2.5 py-0.5 text-xs font-semibold ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
