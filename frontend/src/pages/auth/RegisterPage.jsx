import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import BrandLogo from '../../components/common/BrandLogo';
import { getDashboardPathForRole } from '../../components/routing/RouteGuards';
import { useApp } from '../../context/AppContext';
import { validateRegisterForm } from '../../utils/validators';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { users, register, theme, toggleTheme } = useApp();

  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleFieldChange = (field, nextValue) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    setSubmitError('');
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateRegisterForm(values, users);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const result = register(values);
    if (!result.ok) {
      setSubmitError(result.error || 'Could not create account.');
      return;
    }

    navigate(getDashboardPathForRole(result.user.role), { replace: true });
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
                Course, Group &amp; Assignment Platform
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-xs transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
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
        <main className="w-full max-w-2xl rounded-2xl border border-indigo-200/70 bg-white p-6 shadow-xl shadow-indigo-950/10 sm:p-8 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
            Account Registration
          </span>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Create your EduTrack account
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Choose your role as a Student or Professor to open your workspace.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <fieldset>
              <legend className="mb-2 text-sm font-medium text-slate-800 dark:text-slate-200">
                Select Role <span className="text-rose-600">*</span>
              </legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition ${
                    values.role === 'student'
                      ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600 dark:border-emerald-500 dark:bg-emerald-950/40 dark:ring-emerald-500'
                      : 'border-slate-200 bg-slate-50/80 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="student"
                    checked={values.role === 'student'}
                    onChange={() => handleFieldChange('role', 'student')}
                    className="sr-only"
                  />
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Student
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Courses, groups &amp; submissions
                    </p>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition ${
                    values.role === 'professor'
                      ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600 dark:border-indigo-500 dark:bg-indigo-950/40 dark:ring-indigo-500'
                      : 'border-slate-200 bg-slate-50/80 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="professor"
                    checked={values.role === 'professor'}
                    onChange={() => handleFieldChange('role', 'professor')}
                    className="sr-only"
                  />
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Professor
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Manage courses &amp; track work
                    </p>
                  </div>
                </label>
              </div>
              {errors.role && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.role}
                </p>
              )}
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="register-name"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Full Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="register-name"
                  type="text"
                  value={values.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? 'register-name-error' : undefined
                  }
                  placeholder="e.g., Meera Patel"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                {errors.name && (
                  <p
                    id="register-name-error"
                    className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                  >
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="register-email"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Email Address <span className="text-rose-600">*</span>
                </label>
                <input
                  id="register-email"
                  type="email"
                  value={values.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? 'register-email-error' : undefined
                  }
                  placeholder="name@edutrack.edu"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                {errors.email && (
                  <p
                    id="register-email-error"
                    className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                  >
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="register-password"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Password <span className="text-rose-600">*</span>
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    value={values.password}
                    onChange={(e) =>
                      handleFieldChange('password', e.target.value)
                    }
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? 'register-password-error' : undefined
                    }
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-10 pl-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p
                    id="register-password-error"
                    className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                  >
                    {errors.password}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="register-confirm-password"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Confirm Password <span className="text-rose-600">*</span>
                </label>
                <input
                  id="register-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  value={values.confirmPassword}
                  onChange={(e) =>
                    handleFieldChange('confirmPassword', e.target.value)
                  }
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={
                    errors.confirmPassword
                      ? 'register-confirm-error'
                      : undefined
                  }
                  placeholder="Re-enter password"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                {errors.confirmPassword && (
                  <p
                    id="register-confirm-error"
                    className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                  >
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            </div>

            {submitError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
            >
              <span>Create Account</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-5 border-t border-slate-200 pt-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Sign in here
            </Link>
          </p>
        </main>
      </div>
    </div>
  );
}
