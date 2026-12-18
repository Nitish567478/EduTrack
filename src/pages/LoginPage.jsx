import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  GraduationCap,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import BrandLogo from '../components/common/BrandLogo';
import { getDashboardPathForRole } from '../components/routing/RouteGuards';
import { useApp } from '../context/AppContext';

const ROLE_CARDS = [
  {
    role: 'admin',
    title: 'Admin Login',
    subtitle: 'Admin Management Portal',
    description:
      'Create and manage coursework, target student cohorts, and review submitted assignments.',
    icon: ShieldCheck,
    accentClasses:
      'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
    badgeClasses:
      'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800',
    hoverClasses:
      'hover:border-indigo-400 hover:bg-indigo-50/70 dark:hover:border-indigo-500 dark:hover:bg-indigo-950/40',
  },
  {
    role: 'student',
    title: 'Student Login',
    subtitle: 'Student Coursework Portal',
    description:
      'View assigned coursework, open submission folders, submit project links, and track completion.',
    icon: GraduationCap,
    accentClasses:
      'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
    badgeClasses:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800',
    hoverClasses:
      'hover:border-emerald-400 hover:bg-emerald-50/70 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/40',
  },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const { role: roleParam } = useParams();
  const { users, loginAsUser, theme, toggleTheme, storageError } = useApp();
  const [selectedUserId, setSelectedUserId] = useState('');
  const [validationError, setValidationError] = useState('');

  const hasValidRoleParam = roleParam === 'admin' || roleParam === 'student';
  const selectedRole = hasValidRoleParam ? roleParam : null;

  useEffect(() => {
    setSelectedUserId('');
    setValidationError('');
  }, [selectedRole]);

  // Redirect unknown /login/:role params back to role selection
  if (roleParam && !hasValidRoleParam) {
    return <Navigate to="/login" replace />;
  }

  const roleUsers = selectedRole
    ? users.filter((user) => user.role === selectedRole)
    : [];

  const handleSelectRole = (role) => {
    setSelectedUserId('');
    setValidationError('');
    navigate(`/login/${role}`);
  };

  const handleBackToRoles = () => {
    setSelectedUserId('');
    setValidationError('');
    navigate('/login');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!selectedUserId) {
      setValidationError('Please select an account before continuing.');
      return;
    }
    const result = loginAsUser(selectedUserId);
    if (!result.ok) {
      setValidationError(result.error || 'Could not sign in.');
      return;
    }
    if (result.user) {
      navigate(getDashboardPathForRole(result.user.role), { replace: true });
    }
  };

  const renderUserOption = (user) => {
    const isSelected = selectedUserId === user.id;
    const isAdmin = user.role === 'admin';

    return (
      <label
        key={user.id}
        className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 transition focus-within:ring-2 focus-within:ring-indigo-500 ${
          isSelected
            ? 'border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-600 dark:border-indigo-500 dark:bg-indigo-950/50 dark:ring-indigo-500'
            : 'border-slate-200/90 bg-slate-50/90 hover:border-slate-300 hover:bg-slate-100/80 dark:border-slate-700/80 dark:bg-slate-800/60 dark:hover:border-slate-600 dark:hover:bg-slate-800'
        }`}
      >
        <input
          type="radio"
          name="portalAccount"
          value={user.id}
          checked={isSelected}
          onChange={() => {
            setSelectedUserId(user.id);
            setValidationError('');
          }}
          className="sr-only"
        />

        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              isAdmin
                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
            }`}
          >
            {isAdmin ? (
              <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <GraduationCap className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {user.name}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {user.email}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
              isAdmin
                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
            }`}
          >
            {isAdmin ? 'Admin' : 'Student'}
          </span>
          <span
            aria-hidden="true"
            className={`flex h-5 w-5 items-center justify-center rounded-full border transition ${
              isSelected
                ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                : 'border-slate-300 dark:border-slate-600'
            }`}
          >
            {isSelected && <Check className="h-3 w-3" />}
          </span>
        </div>
      </label>
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-indigo-200/80 via-slate-200 to-sky-200/80 dark:from-slate-950 dark:via-indigo-950/70 dark:to-slate-900">
      <header className="border-b border-slate-200/90 bg-white/95 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95">
        <div className="flex w-full items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                EduTrack
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Assignment &amp; Review Platform
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-xs transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4" aria-hidden="true" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4" aria-hidden="true" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center px-4 py-6 sm:px-6 lg:px-8">
        <main className="w-full max-w-5xl rounded-2xl border border-indigo-200/70 bg-white p-6 shadow-xl shadow-indigo-950/10 sm:p-8 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
          <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
              Academic Portal
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {selectedRole === null
                ? 'Sign in to your workspace'
                : selectedRole === 'admin'
                  ? 'Select an Admin account'
                  : 'Select a Student account'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              {selectedRole === null
                ? 'Choose your role below to continue to the admin or student portal.'
                : `Choose your ${
                    selectedRole === 'admin' ? 'admin' : 'student'
                  } profile to open your assignments and review workspace.`}
            </p>
          </div>

          {storageError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{storageError}</span>
            </div>
          )}

          {selectedRole === null ? (
            <div className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                {ROLE_CARDS.map((card) => {
                  const Icon = card.icon;
                  const accountCount = users.filter(
                    (user) => user.role === card.role
                  ).length;

                  return (
                    <button
                      key={card.role}
                      type="button"
                      onClick={() => handleSelectRole(card.role)}
                      className={`group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-slate-100/70 p-5 text-left shadow-xs transition focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700/80 dark:bg-slate-800/70 ${card.hoverClasses}`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div
                            className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.accentClasses}`}
                          >
                            <Icon className="h-5.5 w-5.5" aria-hidden="true" />
                          </div>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${card.badgeClasses}`}
                          >
                            {accountCount}{' '}
                            {card.role === 'admin' ? 'Admins' : 'Students'}
                          </span>
                        </div>

                        <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
                          {card.title}
                        </h3>
                        <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                          {card.subtitle}
                        </p>
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {card.description}
                        </p>
                      </div>

                      <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 transition group-hover:translate-x-0.5 dark:text-indigo-400">
                        <span>
                          Continue as{' '}
                          {card.role === 'admin' ? 'Admin' : 'Student'}
                        </span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                Your session, assignments, and submission progress stay saved
                between visits.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="animate-fade-slide mt-6 space-y-6"
              noValidate
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleBackToRoles}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back to role selection</span>
                </button>

                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {roleUsers.length}{' '}
                  {selectedRole === 'admin' ? 'Admin' : 'Student'}{' '}
                  {roleUsers.length === 1 ? 'account' : 'accounts'} available
                </span>
              </div>

              <fieldset>
                <legend className="mb-3 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  {selectedRole === 'admin'
                    ? `Admins (${roleUsers.length})`
                    : `Students (${roleUsers.length})`}
                </legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {roleUsers.map(renderUserOption)}
                </div>
              </fieldset>

              {validationError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{validationError}</span>
                </div>
              )}

              <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Your session, assignments, and submission progress stay saved
                  between visits.
                </p>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                >
                  <span>Continue to Dashboard</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
