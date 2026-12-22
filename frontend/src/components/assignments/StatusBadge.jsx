import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Crown,
  User,
  Users,
} from 'lucide-react';

const STATUS_STYLES = {
  submitted: {
    label: 'Submitted',
    icon: CheckCircle2,
    classes:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  acknowledged: {
    label: 'Acknowledged',
    icon: CheckCircle2,
    classes:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  pending: {
    label: 'Pending',
    icon: Clock,
    classes:
      'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300',
  },
  overdue: {
    label: 'Overdue',
    icon: AlertTriangle,
    classes:
      'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300',
  },
  individual: {
    label: 'Individual',
    icon: User,
    classes:
      'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800/70 dark:bg-sky-950/60 dark:text-sky-300',
  },
  group: {
    label: 'Group',
    icon: Users,
    classes:
      'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800/70 dark:bg-violet-950/60 dark:text-violet-300',
  },
  leader: {
    label: 'Group Leader',
    icon: Crown,
    classes:
      'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300',
  },
  published: {
    label: 'Published',
    icon: CheckCircle2,
    classes:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  draft: {
    label: 'Draft',
    icon: Clock,
    classes:
      'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
  in_progress: {
    label: 'In Progress',
    icon: Clock,
    classes:
      'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800/70 dark:bg-sky-950/60 dark:text-sky-300',
  },
  completed: {
    label: 'Completed',
    icon: CheckCircle2,
    classes:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
};

export default function StatusBadge({ status, labelOverride }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.pending;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap ${config.classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{labelOverride || config.label}</span>
    </span>
  );
}
