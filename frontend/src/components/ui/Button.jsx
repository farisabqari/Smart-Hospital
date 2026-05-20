export default function Button({
  children, variant = 'primary', size = 'md', loading, disabled, className = '', ...props
}) {
  const base = 'rounded-[60px] font-medium transition-all duration-200 inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-[#e60000] text-white hover:bg-[#cc0000]',
    secondary: 'bg-[#25282b] text-white hover:bg-[#1f2124]',
    outline: 'border border-[#e60000] text-[#e60000] hover:bg-[#fff0f0]',
    ghost: 'text-[#7e7e7e] hover:text-[#25282b] hover:bg-[#f2f2f2]',
  };

  const sizes = {
    sm: 'px-5 py-2 text-sm',
    md: 'px-8 py-3 text-[18px]',
    lg: 'px-10 py-3.5 text-[18px]',
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {children}
    </button>
  );
}
