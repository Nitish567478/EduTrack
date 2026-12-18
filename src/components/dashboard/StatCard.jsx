import ProgressBar from '../common/ProgressBar';

export default function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  accent = 'indigo',
  progressValue,
}) {
  const accentMap = {
    indigo:
      'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400',
    emerald:
      'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400',
    amber:
      'bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400',
    slate: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              accentMap[accent] || accentMap.indigo
            }`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      </div>

      {typeof progressValue === 'number' && (
        <div className="mt-3">
          <ProgressBar value={progressValue} label={label} size="sm" />
        </div>
      )}

      {subtext && (
        <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400">
          {subtext}
        </p>
      )}
    </div>
  );
}
