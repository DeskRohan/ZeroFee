import { forwardRef } from 'react';

export const Input = forwardRef(function Input(
  { label, error, id, className = '', ...props },
  ref
) {
  const inputId = id || props.name;
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium text-[#14142B]"
        >
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        className={`w-full squircle-md border bg-white px-3.5 py-2.5 text-sm text-[#14142B] placeholder:text-[#6B7280] focus:outline-none focus-visible:ring-2 ${
          error
            ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
            : 'border-[#E5E7EB] focus:border-[#2F6BFF] focus:ring-[#2F6BFF]/20'
        } ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs font-medium text-[#DC2626]">{error}</p>}
    </div>
  );
});
