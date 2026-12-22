import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import Header from './Header';

export default function DashboardLayout() {
  const { storageError, dismissStorageError, toast, dismissToast } = useApp();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Header />

      <main className="w-full px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        {storageError && (
          <div
            role="alert"
            className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{storageError}</span>
            </div>
            <button
              type="button"
              onClick={dismissStorageError}
              aria-label="Dismiss storage notice"
              className="rounded p-1 hover:bg-amber-100 dark:hover:bg-amber-900/60"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <Outlet />
      </main>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-fade-slide fixed right-4 bottom-4 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 shadow-lg dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        >
          <CheckCircle2
            className="h-4.5 w-4.5 shrink-0 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="rounded p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
