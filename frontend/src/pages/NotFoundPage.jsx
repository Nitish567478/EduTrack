import { ArrowLeft, FileQuestion } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/common/BrandLogo';
import { getDashboardPathForRole } from '../components/routing/RouteGuards';
import { useApp } from '../context/AppContext';

export default function NotFoundPage() {
  const { activeUser, sessionToken } = useApp();
  const isLoggedIn = Boolean(activeUser && sessionToken);
  const targetPath = isLoggedIn
    ? getDashboardPathForRole(activeUser.role)
    : '/login';
  const targetLabel = isLoggedIn ? 'Back to Dashboard' : 'Go to Login';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12 text-center dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
          <FileQuestion className="h-6 w-6" aria-hidden="true" />
        </div>

        <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
          404 Error
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Page not found
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          The route you requested does not exist or may have moved. Return to
          your EduTrack workspace to continue.
        </p>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            to={targetPath}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{targetLabel}</span>
          </Link>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <BrandLogo className="h-5 w-5 rounded-md" iconClassName="h-3 w-3" />
          <span>EduTrack Assignment &amp; Review Dashboard</span>
        </div>
      </div>
    </div>
  );
}
