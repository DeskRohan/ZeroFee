export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold transition-[transform,background-color,border-color,box-shadow] duration-[140ms] ease-[var(--ease-out)] hover:-translate-y-[1px] active:scale-[0.97] cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0 disabled:active:scale-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 squircle-sm';

  const variants = {
    primary: 'bg-[#2F6BFF] text-white hover:bg-[#1E56E6] focus:ring-[#2F6BFF]',
    orange: 'bg-[#FF7A1A] text-white hover:bg-[#E8660A] focus:ring-[#FF7A1A]',
    secondary:
      'bg-white text-[#14142B] border border-[#E5E7EB] hover:bg-[#F7F8FA] focus:ring-[#2F6BFF]',
    ghost: 'bg-transparent text-[#4B5563] hover:bg-[#F7F8FA] hover:text-[#14142B] focus:ring-[#2F6BFF]',
    danger: 'bg-[#DC2626] text-white hover:bg-[#B91C1C] focus:ring-[#DC2626]',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
