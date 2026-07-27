const COLOR_MAP = {
  gray: 'bg-zinc-100 text-zinc-600 border-zinc-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  red: 'bg-red-50 text-red-700 border-red-200',
  brand: 'bg-brand-light text-brand-dark border-brand-light',
};

const Badge = ({ children, color = 'gray', className = '' }) => {
  return (
    <span
      className={`inline-block font-mono text-xs px-2.5 py-1 rounded-full border capitalize ${COLOR_MAP[color]} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;