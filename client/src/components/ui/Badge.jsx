const COLOR_MAP = {
  gray: 'bg-zinc-100 text-zinc-600',
  amber: 'bg-amber-50 text-amber-700',
  red: 'bg-red-50 text-red-700',
  brand: 'bg-brand-light text-brand-dark',
};

const Badge = ({ children, color = 'gray', className = '' }) => {
  return (
    <span
      className={`inline-block text-xs px-2 py-0.5 rounded-full capitalize font-medium ${COLOR_MAP[color]} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;