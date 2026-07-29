const StatCard = ({ label, value, suffix = '', large = false, accent = false }) => {
  return (
    <div
      className={`bg-surface border border-border rounded-2xl p-5 shadow-sm ${
        large ? 'flex flex-col justify-between' : ''
      }`}
    >
      <p className="font-mono text-[11px] uppercase tracking-wider text-text-secondary mb-2">
        {label}
      </p>
      <p
        className={`font-display font-semibold tracking-tight ${
          large ? 'text-5xl' : 'text-3xl'
        } ${accent ? 'text-brand' : 'text-text-primary'}`}
      >
        {value}
        {suffix && (
          <span className="text-lg text-text-secondary font-sans ml-1">
            {suffix}
          </span>
        )}
      </p>
    </div>
  );
};

export default StatCard;