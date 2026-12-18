import { Route, Routes } from 'react-router-dom';
import DashboardLayout from './components/common/DashboardLayout';
import ErrorBoundary from './components/common/ErrorBoundary';
import {
  ProtectedRoute,
  PublicOnlyRoute,
  RoleHomeRedirect,
} from './components/routing/RouteGuards';
import { AppProvider } from './context/AppContext';
import AdminAssignmentManagement from './pages/AdminAssignmentManagement';
import AdminDashboard from './pages/AdminDashboard';
import AssignmentReview from './pages/AssignmentReview';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import StudentAssignmentDetails from './pages/StudentAssignmentDetails';
import StudentDashboard from './pages/StudentDashboard';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RoleHomeRedirect />} />

      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/login/:role" element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRole="admin" />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route
            path="/admin/assignments"
            element={<AdminAssignmentManagement />}
          />
          <Route
            path="/admin/assignments/:assignmentId/review"
            element={<AssignmentReview />}
          />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRole="student" />}>
        <Route element={<DashboardLayout />}>
          <Route path="/student" element={<StudentDashboard />} />
          <Route
            path="/student/assignments/:assignmentId"
            element={<StudentAssignmentDetails />}
          />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </ErrorBoundary>
  );
}
