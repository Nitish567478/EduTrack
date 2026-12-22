import { Navigate, Outlet } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

export function getDashboardPathForRole(role) {
  return role === 'professor' ? '/professor' : '/student';
}

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
      <div className="flex flex-col items-center gap-3 text-center">
        <div
          className="h-8 w-8 animate-spin rounded-full border-3 border-indigo-600 border-t-transparent"
          role="status"
          aria-label="Loading application"
        />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
          Loading EduTrack dashboard...
        </p>
      </div>
    </div>
  );
}

export function ProtectedRoute({ allowedRole }) {
  const { activeUser, sessionToken, isLoading } = useApp();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!activeUser || !sessionToken) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && activeUser.role !== allowedRole) {
    return <Navigate to={getDashboardPathForRole(activeUser.role)} replace />;
  }

  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { activeUser, sessionToken, isLoading } = useApp();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (activeUser && sessionToken) {
    return <Navigate to={getDashboardPathForRole(activeUser.role)} replace />;
  }

  return <Outlet />;
}

export function RoleHomeRedirect() {
  const { activeUser, sessionToken, isLoading } = useApp();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!activeUser || !sessionToken) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getDashboardPathForRole(activeUser.role)} replace />;
}
