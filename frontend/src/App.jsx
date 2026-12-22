import { Route, Routes } from 'react-router-dom';
import DashboardLayout from './components/common/DashboardLayout';
import ErrorBoundary from './components/common/ErrorBoundary';
import {
  ProtectedRoute,
  PublicOnlyRoute,
  RoleHomeRedirect,
} from './components/routing/RouteGuards';
import { AppProvider } from './context/AppContext';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';
import ProfessorAssignmentFormPage from './pages/professor/ProfessorAssignmentFormPage';
import ProfessorCourseAssignments from './pages/professor/ProfessorCourseAssignments';
import ProfessorDashboard from './pages/professor/ProfessorDashboard';
import StudentCourseAssignments from './pages/student/StudentCourseAssignments';
import StudentCourseGroups from './pages/student/StudentCourseGroups';
import StudentDashboard from './pages/student/StudentDashboard';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RoleHomeRedirect />} />

      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRole="professor" />}>
        <Route element={<DashboardLayout />}>
          <Route path="/professor" element={<ProfessorDashboard />} />
          <Route
            path="/professor/courses/:courseId/assignments"
            element={<ProfessorCourseAssignments />}
          />
          <Route
            path="/professor/courses/:courseId/assignments/new"
            element={<ProfessorAssignmentFormPage />}
          />
          <Route
            path="/professor/assignments/:assignmentId/edit"
            element={<ProfessorAssignmentFormPage />}
          />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRole="student" />}>
        <Route element={<DashboardLayout />}>
          <Route path="/student" element={<StudentDashboard />} />
          <Route
            path="/student/courses/:courseId/assignments"
            element={<StudentCourseAssignments />}
          />
          <Route
            path="/student/courses/:courseId/groups"
            element={<StudentCourseGroups />}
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
