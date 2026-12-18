import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  loadAppData,
  readStoredActiveUserId,
  resetDemoStorage,
  saveActiveUserId,
  saveAssignments,
  saveTheme,
} from '../services/storageService';
import {
  getAssignmentsCreatedByAdmin,
  getAssignmentsForStudent,
} from '../utils/calculations';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [activeUserId, setActiveUserId] = useState(null);
  const [theme, setTheme] = useState('light');
  const [isLoading, setIsLoading] = useState(true);
  const [storageError, setStorageError] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const data = loadAppData();
    setUsers(data.users);
    setAssignments(data.assignments);
    setActiveUserId(data.activeUserId);
    setTheme(data.theme);
    setStorageError(data.storageError);
    setIsLoading(false);
  }, []);

  // Re-sync active session on bfcache restore (pageshow) or cross-tab logout (storage)
  useEffect(() => {
    const syncSession = () => {
      const storedId = readStoredActiveUserId();
      setActiveUserId(storedId);
    };

    const handlePageShow = (event) => {
      if (event.persisted) {
        syncSession();
      }
    };

    const handleStorage = (event) => {
      if (event.key === null || event.key === 'joineazy_active_user') {
        syncSession();
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (message, variant = 'success') => {
    setToast({ id: Date.now(), message, variant });
  };

  const activeUser = useMemo(
    () => users.find((user) => user.id === activeUserId) || null,
    [users, activeUserId]
  );

  // If stored activeUserId no longer matches a valid seeded user, clear it safely
  useEffect(() => {
    if (!isLoading && activeUserId && !activeUser) {
      setActiveUserId(null);
      saveActiveUserId(null);
    }
  }, [isLoading, activeUserId, activeUser]);

  const studentUsers = useMemo(
    () => users.filter((user) => user.role === 'student'),
    [users]
  );

  const loginAsUser = (userId) => {
    const targetUser = users.find((user) => user.id === userId);
    if (!targetUser) {
      return { ok: false, error: 'Please select a valid account.' };
    }
    setActiveUserId(targetUser.id);
    const result = saveActiveUserId(targetUser.id);
    if (!result.ok) {
      setStorageError(result.error);
    }
    showToast(`Signed in as ${targetUser.name}`);
    return { ok: true, user: targetUser, error: null };
  };

  const logout = () => {
    setActiveUserId(null);
    saveActiveUserId(null);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const confirmStudentSubmission = (assignmentId, submissionDetails = {}) => {
    if (!activeUser || activeUser.role !== 'student') {
      return { ok: false, error: 'Only students can confirm submissions.' };
    }

    const target = assignments.find((a) => a.id === assignmentId);
    if (!target || !target.assignedStudentIds.includes(activeUser.id)) {
      return { ok: false, error: 'Assignment not found for your account.' };
    }

    const currentStatus = target.submissions?.[activeUser.id]?.status;
    if (currentStatus === 'submitted') {
      return { ok: false, error: 'This assignment is already marked as submitted.' };
    }

    const now = new Date().toISOString();
    const updatedAssignments = assignments.map((assignment) => {
      if (assignment.id !== assignmentId) return assignment;
      return {
        ...assignment,
        submissions: {
          ...assignment.submissions,
          [activeUser.id]: {
            status: 'submitted',
            submittedAt: now,
            githubUrl: (submissionDetails.githubUrl || '').trim(),
            liveUrl: (submissionDetails.liveUrl || '').trim(),
            driveUrl: (submissionDetails.driveUrl || '').trim(),
            description: (submissionDetails.description || '').trim(),
            reviewStatus: 'pending_review',
            reviewedAt: null,
            reviewedBy: null,
            studentProfile: {
              id: activeUser.id,
              name: activeUser.name,
              email: activeUser.email,
              role: activeUser.role,
            },
          },
        },
        updatedAt: now,
      };
    });

    setAssignments(updatedAssignments);
    const persisted = saveAssignments(updatedAssignments);
    if (!persisted.ok) {
      setStorageError(persisted.error);
    }
    showToast(`Submitted "${target.title}"`);
    return { ok: true, error: null };
  };

  const createAssignment = (formValues) => {
    if (!activeUser || activeUser.role !== 'admin') {
      return { ok: false, error: 'Only admins can create assignments.' };
    }

    const validStudentIdSet = new Set(studentUsers.map((s) => s.id));
    const resolvedStudentIds =
      formValues.audienceType === 'all'
        ? studentUsers.map((s) => s.id)
        : Array.from(
            new Set(
              (formValues.selectedStudentIds || []).filter((id) =>
                validStudentIdSet.has(id)
              )
            )
          );

    if (resolvedStudentIds.length === 0) {
      return { ok: false, error: 'At least one student must be assigned.' };
    }

    const now = new Date().toISOString();
    const initialSubmissions = Object.fromEntries(
      resolvedStudentIds.map((studentId) => [
        studentId,
        { status: 'not_submitted', submittedAt: null },
      ])
    );

    const newAssignment = {
      id: `assignment_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      title: formValues.title.trim(),
      description: formValues.description.trim(),
      dueDate: formValues.dueDate,
      driveUrl: formValues.driveUrl.trim(),
      createdBy: activeUser.id,
      assignedStudentIds: resolvedStudentIds,
      submissions: initialSubmissions,
      createdAt: now,
      updatedAt: now,
    };

    const updatedAssignments = [newAssignment, ...assignments];
    setAssignments(updatedAssignments);
    const persisted = saveAssignments(updatedAssignments);
    if (!persisted.ok) {
      setStorageError(persisted.error);
    }
    showToast(`Created "${newAssignment.title}"`);
    return { ok: true, assignment: newAssignment, error: null };
  };

  const updateAssignment = (assignmentId, formValues) => {
    if (!activeUser || activeUser.role !== 'admin') {
      return { ok: false, error: 'Only admins can edit assignments.' };
    }

    const existing = assignments.find((a) => a.id === assignmentId);
    if (!existing || existing.createdBy !== activeUser.id) {
      return { ok: false, error: 'You can only edit assignments you created.' };
    }

    const validStudentIdSet = new Set(studentUsers.map((s) => s.id));
    const resolvedStudentIds =
      formValues.audienceType === 'all'
        ? studentUsers.map((s) => s.id)
        : Array.from(
            new Set(
              (formValues.selectedStudentIds || []).filter((id) =>
                validStudentIdSet.has(id)
              )
            )
          );

    if (resolvedStudentIds.length === 0) {
      return { ok: false, error: 'At least one student must be assigned.' };
    }

    // Preserve existing submission status for students who remain assigned
    const nextSubmissions = {};
    for (const studentId of resolvedStudentIds) {
      const existingRecord = existing.submissions?.[studentId];
      if (existingRecord) {
        nextSubmissions[studentId] = { ...existingRecord };
      } else {
        nextSubmissions[studentId] = {
          status: 'not_submitted',
          submittedAt: null,
        };
      }
    }

    const now = new Date().toISOString();
    const updatedAssignments = assignments.map((assignment) => {
      if (assignment.id !== assignmentId) return assignment;
      return {
        ...assignment,
        title: formValues.title.trim(),
        description: formValues.description.trim(),
        dueDate: formValues.dueDate,
        driveUrl: formValues.driveUrl.trim(),
        assignedStudentIds: resolvedStudentIds,
        submissions: nextSubmissions,
        updatedAt: now,
      };
    });

    setAssignments(updatedAssignments);
    const persisted = saveAssignments(updatedAssignments);
    if (!persisted.ok) {
      setStorageError(persisted.error);
    }
    showToast(`Updated "${formValues.title.trim()}"`);
    return { ok: true, error: null };
  };

  const deleteAssignment = (assignmentId) => {
    if (!activeUser || activeUser.role !== 'admin') {
      return { ok: false, error: 'Only admins can delete assignments.' };
    }

    const existing = assignments.find((a) => a.id === assignmentId);
    if (!existing || existing.createdBy !== activeUser.id) {
      return { ok: false, error: 'You can only delete assignments you created.' };
    }

    const updatedAssignments = assignments.filter((a) => a.id !== assignmentId);
    setAssignments(updatedAssignments);
    const persisted = saveAssignments(updatedAssignments);
    if (!persisted.ok) {
      setStorageError(persisted.error);
    }
    showToast(`Deleted "${existing.title}"`);
    return { ok: true, error: null };
  };

  const markSubmissionReviewed = (assignmentId, studentId) => {
    if (!activeUser || activeUser.role !== 'admin') {
      return { ok: false, error: 'Only admins can review submissions.' };
    }

    const existing = assignments.find((a) => a.id === assignmentId);
    if (!existing || existing.createdBy !== activeUser.id) {
      return {
        ok: false,
        error: 'You can only review submissions for assignments you created.',
      };
    }

    const studentRecord = existing.submissions?.[studentId];
    if (!studentRecord || studentRecord.status !== 'submitted') {
      return {
        ok: false,
        error: 'Only submitted assignments can be marked as reviewed.',
      };
    }

    const now = new Date().toISOString();
    const updatedAssignments = assignments.map((assignment) => {
      if (assignment.id !== assignmentId) return assignment;
      return {
        ...assignment,
        submissions: {
          ...assignment.submissions,
          [studentId]: {
            ...studentRecord,
            reviewStatus: 'reviewed',
            reviewedAt: now,
            reviewedBy: activeUser.id,
          },
        },
        updatedAt: now,
      };
    });

    setAssignments(updatedAssignments);
    const persisted = saveAssignments(updatedAssignments);
    if (!persisted.ok) {
      setStorageError(persisted.error);
    }
    showToast('Submission marked as reviewed');
    return { ok: true, error: null };
  };

  const resetDemoData = () => {
    const resetResult = resetDemoStorage();
    setUsers(resetResult.users);
    setAssignments(resetResult.assignments);
    setStorageError(resetResult.error);
    showToast('Workspace data restored to defaults');
  };

  const visibleAssignments = useMemo(() => {
    if (!activeUser) return [];
    if (activeUser.role === 'student') {
      return getAssignmentsForStudent(assignments, activeUser.id);
    }
    return getAssignmentsCreatedByAdmin(assignments, activeUser.id);
  }, [assignments, activeUser]);

  const value = {
    users,
    studentUsers,
    assignments,
    visibleAssignments,
    activeUser,
    theme,
    isLoading,
    storageError,
    toast,
    dismissToast: () => setToast(null),
    dismissStorageError: () => setStorageError(null),
    loginAsUser,
    logout,
    toggleTheme,
    confirmStudentSubmission,
    markSubmissionReviewed,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
