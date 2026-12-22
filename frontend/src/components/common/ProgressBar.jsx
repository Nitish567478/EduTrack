export default function ProgressBar({
  value = 0,
  label = 'Progress',
  showValue = false,
  tone = 'indigo',
  size = 'md',
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));

  const toneClasses = {
    indigo: 'bg-indigo-600 dark:bg-indigo-500',
    emerald: 'bg-emerald-600 dark:bg-emerald-500',
    amber: 'bg-amber-500 dark:bg-amber-400',
  };

  const heightClasses = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-3',
  };

  return (
    <div className="w-full">
      {showValue && (
        <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
          <span>{label}</span>
          <span>{clamped}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className={`w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 ${
          heightClasses[size] || heightClasses.md
        }`}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${
            clamped === 100
              ? 'bg-emerald-600 dark:bg-emerald-500'
              : toneClasses[tone] || toneClasses.indigo
          }`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
