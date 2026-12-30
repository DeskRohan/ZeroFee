import { Link } from 'react-router-dom';

export function Logo({ to = '/', size = 'md', className = '' }) {
  const sizes = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-3xl',
  };

  const content = (
    <span
      className={`inline-flex items-baseline font-extrabold tracking-tight select-none ${sizes[size]} ${className}`}
      style={{ fontFamily: 'var(--font-display)' }}
    >
      <span className="text-[#14142B]">zer</span>
      <span className="text-[#2F6BFF]">Ø</span>
      <span className="text-[#14142B]">fee</span>
      <span className="text-[#FF7A1A]">.</span>
    </span>
  );

  if (!to) return content;

  return (
    <Link
      to={to}
      aria-label="ZeroFee home"
      className="inline-flex items-center rounded-md focus:outline-none"
    >
      {content}
    </Link>
  );
}
