import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  authenticateUser,
  createSimulatedToken,
} from '../services/authService';
import {
  loadAppData,
  readStoredSessionUserId,
  saveAssignments,
  saveCourses,
  saveGroupAcks,
  saveGroupNotifications,
  saveGroupSubmissions,
  saveGroupTasks,
  saveGroups,
  saveIndividualAcks,
  saveIndividualSubmissions,
  saveSessionToken,
  saveTheme,
  saveUsers,
} from '../services/storageService';
import {
  getCoursesForProfessor,
  getCoursesForStudent,
  getGroupAck,
  getGroupSubmission,
  getGroupsForCourse,
  getIndividualAck,
  getIndividualSubmission,
  getPublishedAssignmentsForCourse,
  getStudentGroupInCourse,
} from '../utils/calculations';
import {
  generateUniqueCourseCode,
  generateUniqueCourseId,
  generateUniqueStudentId,
  generateUniqueSubmissionId,
  getCourseMaxGroupMembers,
} from '../utils/idGenerators';
import {
  validateGroupForm,
  validateGroupTaskForm,
  validateSubmissionForm,
} from '../utils/validators';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [groups, setGroups] = useState([]);
  const [groupTasks, setGroupTasks] = useState([]);
  const [groupNotifications, setGroupNotifications] = useState([]);
  const [individualAcks, setIndividualAcks] = useState([]);
  const [groupAcks, setGroupAcks] = useState([]);
  const [individualSubmissions, setIndividualSubmissions] = useState([]);
  const [groupSubmissions, setGroupSubmissions] = useState([]);
  const [sessionToken, setSessionToken] = useState(null);
  const [activeUserId, setActiveUserId] = useState(null);
  const [theme, setTheme] = useState('light');
  const [isLoading, setIsLoading] = useState(true);
  const [storageError, setStorageError] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const data = loadAppData();
    setUsers(data.users);
    setCourses(data.courses);
    setAssignments(data.assignments);
    setGroups(data.groups);
    setGroupTasks(data.groupTasks);
    setGroupNotifications(data.groupNotifications);
    setIndividualAcks(data.individualAcks);
    setGroupAcks(data.groupAcks);
    setIndividualSubmissions(data.individualSubmissions);
    setGroupSubmissions(data.groupSubmissions);
    setSessionToken(data.sessionToken);
    setActiveUserId(data.activeUserId);
    setTheme(data.theme);
    setStorageError(data.storageError);
    setIsLoading(false);
  }, []);

  // Re-sync session and shared collections on bfcache restore or cross-tab updates
  useEffect(() => {
    const syncSession = () => {
      const storedUserId = readStoredSessionUserId(users);
      setActiveUserId(storedUserId);
      if (!storedUserId) {
        setSessionToken(null);
      }
    };

    const handlePageShow = (event) => {
      if (event.persisted) {
        syncSession();
      }
    };

    const handleStorage = (event) => {
      if (event.key === null || event.key === 'edutrack_session_token') {
        syncSession();
      }
      if (event.key && event.key.startsWith('edutrack_')) {
        const refreshed = loadAppData();
        setUsers(refreshed.users);
        setCourses(refreshed.courses);
        setAssignments(refreshed.assignments);
        setGroups(refreshed.groups);
        setGroupTasks(refreshed.groupTasks);
        setGroupNotifications(refreshed.groupNotifications);
        setIndividualAcks(refreshed.individualAcks);
        setGroupAcks(refreshed.groupAcks);
        setIndividualSubmissions(refreshed.individualSubmissions);
        setGroupSubmissions(refreshed.groupSubmissions);
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('storage', handleStorage);
    };
  }, [users]);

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

  useEffect(() => {
    if (!isLoading && activeUserId && !activeUser) {
      setActiveUserId(null);
      setSessionToken(null);
      saveSessionToken(null);
    }
  }, [isLoading, activeUserId, activeUser]);

  const login = ({ email, password }) => {
    const authResult = authenticateUser(users, email, password);
    if (!authResult.ok) {
      return authResult;
    }
    setActiveUserId(authResult.user.id);
    setSessionToken(authResult.token);
    const persisted = saveSessionToken(authResult.token);
    if (!persisted.ok) {
      setStorageError(persisted.error);
    }
    showToast(`Welcome back, ${authResult.user.name}`);
    return { ok: true, user: authResult.user, error: null };
  };

  const register = ({ name, email, password, role }) => {
    const normalizedEmail = (email || '').trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return {
        ok: false,
        field: 'email',
        error: 'An account with this email already exists.',
      };
    }

    if (role !== 'student' && role !== 'professor') {
      return { ok: false, field: 'role', error: 'Invalid role selected.' };
    }

    const newUser = {
      id: `user_${role === 'professor' ? 'prof' : 'student'}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ...(role === 'student'
        ? { studentId: generateUniqueStudentId(users) }
        : {}),
      name: name.trim(),
      email: normalizedEmail,
      password,
      role,
    };

    const updatedUsers = [...users, newUser];
    const token = createSimulatedToken(newUser);

    setUsers(updatedUsers);
    setActiveUserId(newUser.id);
    setSessionToken(token);

    const usersSave = saveUsers(updatedUsers);
    const tokenSave = saveSessionToken(token);
    if (!usersSave.ok || !tokenSave.ok) {
      setStorageError(usersSave.error || tokenSave.error);
    }

    showToast(`Account created! Signed in as ${newUser.name}`);
    return { ok: true, user: newUser, error: null };
  };

  const logout = () => {
    setActiveUserId(null);
    setSessionToken(null);
    saveSessionToken(null);
    showToast('Signed out successfully');
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const createCourse = ({
    name,
    semester,
    description,
    maxGroupMembers = 5,
  }) => {
    if (!activeUser || activeUser.role !== 'professor') {
      return { ok: false, error: 'Only professors can create courses.' };
    }

    const limit = getCourseMaxGroupMembers({ maxGroupMembers });
    const generatedId = generateUniqueCourseId(courses);
    const generatedCode = generateUniqueCourseCode(courses);
    const newCourse = {
      id: generatedId,
      code: generatedCode,
      name: name.trim(),
      semester: semester.trim(),
      description: (description || '').trim(),
      professorId: activeUser.id,
      maxGroupMembers: limit,
      studentIds: [],
    };

    const updatedCourses = [newCourse, ...courses];
    setCourses(updatedCourses);
    const res = saveCourses(updatedCourses);
    if (!res.ok) setStorageError(res.error);
    showToast(`Created course ${newCourse.code}: ${newCourse.name}`);
    return { ok: true, course: newCourse, error: null };
  };

  const updateCourse = (
    courseId,
    { name, semester, description, maxGroupMembers }
  ) => {
    if (!activeUser || activeUser.role !== 'professor') {
      return { ok: false, error: 'Only professors can edit courses.' };
    }

    const existing = courses.find((c) => c.id === courseId);
    if (!existing || existing.professorId !== activeUser.id) {
      return {
        ok: false,
        error: 'You can only edit your own courses.',
      };
    }

    const limit = getCourseMaxGroupMembers({
      maxGroupMembers: maxGroupMembers ?? existing.maxGroupMembers,
    });

    const updatedCourse = {
      ...existing,
      id: existing.id, // Preserve internal Course ID strictly
      code: existing.code, // Preserve generated Course Code
      name: name.trim(),
      semester: semester.trim(),
      description: (description || '').trim(),
      maxGroupMembers: limit,
    };

    const updatedCourses = courses.map((course) =>
      course.id === courseId ? updatedCourse : course
    );

    setCourses(updatedCourses);
    const res = saveCourses(updatedCourses);
    if (!res.ok) setStorageError(res.error);
    showToast(`Updated ${updatedCourse.code} — ${updatedCourse.name}`);
    return { ok: true, course: updatedCourse, error: null };
  };

  const deleteCourse = (courseId) => {
    if (!activeUser || activeUser.role !== 'professor') {
      return { ok: false, error: 'Only professors can delete courses.' };
    }

    const targetCourse = courses.find((c) => c.id === courseId);
    if (!targetCourse) {
      return { ok: false, error: 'Course not found.' };
    }

    if (targetCourse.professorId !== activeUser.id) {
      return {
        ok: false,
        error: 'You can only delete courses you created.',
      };
    }

    const deletedAssignmentIds = new Set(
      assignments.filter((a) => a.courseId === courseId).map((a) => a.id)
    );
    const deletedGroupIds = new Set(
      groups.filter((g) => g.courseId === courseId).map((g) => g.id)
    );

    const updatedCourses = courses.filter((c) => c.id !== courseId);
    const updatedAssignments = assignments.filter(
      (a) => a.courseId !== courseId
    );
    const updatedGroups = groups.filter((g) => g.courseId !== courseId);
    const updatedGroupTasks = groupTasks.filter(
      (t) =>
        t.courseId !== courseId &&
        !deletedGroupIds.has(t.groupId) &&
        !(t.assignmentId && deletedAssignmentIds.has(t.assignmentId))
    );
    const updatedGroupNotifs = groupNotifications.filter(
      (n) =>
        n.courseId !== courseId &&
        !deletedGroupIds.has(n.groupId) &&
        !(n.assignmentId && deletedAssignmentIds.has(n.assignmentId))
    );
    const updatedIndAcks = individualAcks.filter(
      (a) => !deletedAssignmentIds.has(a.assignmentId)
    );
    const updatedGrpAcks = groupAcks.filter(
      (a) =>
        !deletedAssignmentIds.has(a.assignmentId) &&
        !deletedGroupIds.has(a.groupId)
    );
    const updatedIndSubs = individualSubmissions.filter(
      (s) =>
        s.courseId !== courseId && !deletedAssignmentIds.has(s.assignmentId)
    );
    const updatedGrpSubs = groupSubmissions.filter(
      (s) =>
        s.courseId !== courseId &&
        !deletedAssignmentIds.has(s.assignmentId) &&
        !deletedGroupIds.has(s.groupId)
    );

    setCourses(updatedCourses);
    setAssignments(updatedAssignments);
    setGroups(updatedGroups);
    setGroupTasks(updatedGroupTasks);
    setGroupNotifications(updatedGroupNotifs);
    setIndividualAcks(updatedIndAcks);
    setGroupAcks(updatedGrpAcks);
    setIndividualSubmissions(updatedIndSubs);
    setGroupSubmissions(updatedGrpSubs);

    const saveResults = [
      saveCourses(updatedCourses),
      saveAssignments(updatedAssignments),
      saveGroups(updatedGroups),
      saveGroupTasks(updatedGroupTasks),
      saveGroupNotifications(updatedGroupNotifs),
      saveIndividualAcks(updatedIndAcks),
      saveGroupAcks(updatedGrpAcks),
      saveIndividualSubmissions(updatedIndSubs),
      saveGroupSubmissions(updatedGrpSubs),
    ];

    const firstFailure = saveResults.find((r) => !r.ok);
    if (firstFailure) {
      setStorageError(firstFailure.error);
    }

    showToast(
      `Deleted course ${targetCourse.code} — ${targetCourse.name} and its associated records`
    );
    return { ok: true, error: null };
  };

  const enrollInCourse = (courseId) => {
    if (!activeUser || activeUser.role !== 'student') {
      return { ok: false, error: 'Only students can enroll in courses.' };
    }

    const target = courses.find((c) => c.id === courseId);
    if (!target) {
      return { ok: false, error: 'Course not found.' };
    }

    if (target.studentIds.includes(activeUser.id)) {
      return { ok: true, error: null };
    }

    const updatedCourses = courses.map((course) =>
      course.id === courseId
        ? { ...course, studentIds: [...course.studentIds, activeUser.id] }
        : course
    );

    setCourses(updatedCourses);
    const res = saveCourses(updatedCourses);
    if (!res.ok) setStorageError(res.error);
    showToast(`Enrolled in ${target.code} — ${target.name}`);
    return { ok: true, error: null };
  };

  const createAssignment = (courseId, values) => {
    if (!activeUser || activeUser.role !== 'professor') {
      return { ok: false, error: 'Only professors can create assignments.' };
    }

    const targetCourse = courses.find((c) => c.id === courseId);
    if (!targetCourse || targetCourse.professorId !== activeUser.id) {
      return {
        ok: false,
        error: 'You can only create assignments in your own courses.',
      };
    }

    const now = new Date().toISOString();
    const status = values.status === 'draft' ? 'draft' : 'published';
    const newAssignment = {
      id: `assignment_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      courseId,
      title: values.title.trim(),
      description: values.description.trim(),
      deadline: values.deadline,
      oneDriveLink: values.oneDriveLink.trim(),
      submissionType: values.submissionType,
      status,
      createdAt: now,
      updatedAt: now,
    };

    const updatedAssignments = [newAssignment, ...assignments];
    setAssignments(updatedAssignments);
    const res = saveAssignments(updatedAssignments);
    if (!res.ok) setStorageError(res.error);
    showToast(
      status === 'draft'
        ? `Saved draft "${newAssignment.title}"`
        : `Published assignment "${newAssignment.title}"`
    );
    return { ok: true, assignment: newAssignment, error: null };
  };

  const updateAssignment = (assignmentId, values) => {
    if (!activeUser || activeUser.role !== 'professor') {
      return { ok: false, error: 'Only professors can edit assignments.' };
    }

    const existing = assignments.find((a) => a.id === assignmentId);
    if (!existing) {
      return { ok: false, error: 'Assignment not found.' };
    }

    const ownerCourse = courses.find((c) => c.id === existing.courseId);
    if (!ownerCourse || ownerCourse.professorId !== activeUser.id) {
      return {
        ok: false,
        error: 'You can only edit assignments in your own courses.',
      };
    }

    const now = new Date().toISOString();
    const nextStatus =
      values.status === 'draft' || values.status === 'published'
        ? values.status
        : existing.status || 'published';
    const updatedAssignments = assignments.map((assignment) =>
      assignment.id === assignmentId
        ? {
            ...assignment,
            title: values.title.trim(),
            description: values.description.trim(),
            deadline: values.deadline,
            oneDriveLink: values.oneDriveLink.trim(),
            submissionType: values.submissionType,
            status: nextStatus,
            updatedAt: now,
          }
        : assignment
    );

    setAssignments(updatedAssignments);
    const res = saveAssignments(updatedAssignments);
    if (!res.ok) setStorageError(res.error);
    showToast(
      nextStatus === 'draft'
        ? `Saved "${values.title.trim()}" as draft`
        : `Updated "${values.title.trim()}"`
    );
    return { ok: true, error: null };
  };

  const submitIndividualAssignment = (assignmentId, formValues) => {
    if (!activeUser || activeUser.role !== 'student') {
      return { ok: false, error: 'Only students can submit assignments.' };
    }

    const assignment = assignments.find((a) => a.id === assignmentId);
    if (!assignment || assignment.submissionType !== 'individual') {
      return { ok: false, error: 'Individual assignment not found.' };
    }

    const course = courses.find((c) => c.id === assignment.courseId);
    if (!course || !course.studentIds.includes(activeUser.id)) {
      return { ok: false, error: 'You are not enrolled in this course.' };
    }

    const existingSub = getIndividualSubmission(
      individualSubmissions,
      assignmentId,
      activeUser.id
    );
    if (existingSub) {
      return {
        ok: false,
        error: 'You have already submitted this assignment.',
        submission: existingSub,
      };
    }

    const validationErrors = validateSubmissionForm(formValues, 'individual');
    if (Object.keys(validationErrors).length > 0) {
      return {
        ok: false,
        error: 'Please complete all required submission fields with valid links.',
        validationErrors,
      };
    }

    const now = new Date().toISOString();
    const submissionId = generateUniqueSubmissionId(
      individualSubmissions,
      groupSubmissions
    );

    const newSubmission = {
      id: submissionId,
      submissionId,
      courseId: course.id,
      assignmentId: assignment.id,
      studentId: activeUser.id,
      studentCode: activeUser.studentId || activeUser.id,
      studentName: activeUser.name,
      studentEmail: activeUser.email,
      submissionType: 'individual',
      projectDescription: formValues.projectDescription.trim(),
      githubUrl: (formValues.githubUrl || '').trim(),
      liveUrl: (formValues.liveUrl || '').trim(),
      driveUrl: (formValues.driveUrl || '').trim(),
      notes: (formValues.notes || '').trim(),
      status: 'submitted',
      submittedAt: now,
    };

    const updatedSubmissions = [...individualSubmissions, newSubmission];
    setIndividualSubmissions(updatedSubmissions);
    const subSave = saveIndividualSubmissions(updatedSubmissions);

    let ackSave = { ok: true, error: null };
    if (!getIndividualAck(individualAcks, assignmentId, activeUser.id)) {
      const newAck = {
        id: `ind_ack_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        assignmentId,
        studentId: activeUser.id,
        acknowledgedAt: now,
      };
      const updatedAcks = [...individualAcks, newAck];
      setIndividualAcks(updatedAcks);
      ackSave = saveIndividualAcks(updatedAcks);
    }

    if (!subSave.ok || !ackSave.ok) {
      setStorageError(subSave.error || ackSave.error);
    }

    showToast(
      `Assignment submitted! Submission ID: ${newSubmission.submissionId}`
    );
    return { ok: true, submission: newSubmission, error: null };
  };

  const submitGroupAssignment = (assignmentId, formValues) => {
    if (!activeUser || activeUser.role !== 'student') {
      return { ok: false, error: 'Only students can submit assignments.' };
    }

    const assignment = assignments.find((a) => a.id === assignmentId);
    if (!assignment || assignment.submissionType !== 'group') {
      return { ok: false, error: 'Group assignment not found.' };
    }

    const course = courses.find((c) => c.id === assignment.courseId);
    if (!course || !course.studentIds.includes(activeUser.id)) {
      return { ok: false, error: 'You are not enrolled in this course.' };
    }

    const studentGroup = getStudentGroupInCourse(
      groups,
      assignment.courseId,
      activeUser.id
    );
    if (!studentGroup) {
      return {
        ok: false,
        error:
          'You are not part of any group. Create or join one to submit this assignment.',
      };
    }

    if (studentGroup.leaderId !== activeUser.id) {
      return {
        ok: false,
        error: 'Only the group leader can submit this group assignment.',
      };
    }

    const existingSub = getGroupSubmission(
      groupSubmissions,
      assignmentId,
      studentGroup.id
    );
    if (existingSub) {
      return {
        ok: false,
        error: 'Your group has already submitted this assignment.',
        submission: existingSub,
      };
    }

    const validationErrors = validateSubmissionForm(formValues, 'group');
    if (Object.keys(validationErrors).length > 0) {
      return {
        ok: false,
        error: 'Please complete all required submission fields with valid links.',
        validationErrors,
      };
    }

    const userById = new Map(users.map((u) => [u.id, u]));
    const members = (studentGroup.memberIds || [])
      .map((memberId) => userById.get(memberId))
      .filter(Boolean)
      .map((m) => ({
        id: m.id,
        studentId: m.studentId || m.id,
        name: m.name,
        email: m.email,
      }));

    const now = new Date().toISOString();
    const submissionId = generateUniqueSubmissionId(
      individualSubmissions,
      groupSubmissions
    );

    const newSubmission = {
      id: submissionId,
      submissionId,
      courseId: course.id,
      assignmentId: assignment.id,
      groupId: studentGroup.id,
      groupName: studentGroup.name,
      leaderId: activeUser.id,
      leaderCode: activeUser.studentId || activeUser.id,
      leaderName: activeUser.name,
      leaderEmail: activeUser.email,
      members,
      submissionType: 'group',
      projectDescription: formValues.projectDescription.trim(),
      githubUrl: (formValues.githubUrl || '').trim(),
      liveUrl: (formValues.liveUrl || '').trim(),
      driveUrl: (formValues.driveUrl || '').trim(),
      notes: (formValues.notes || '').trim(),
      status: 'submitted',
      submittedAt: now,
    };

    const updatedGroupSubmissions = [...groupSubmissions, newSubmission];
    setGroupSubmissions(updatedGroupSubmissions);
    const subSave = saveGroupSubmissions(updatedGroupSubmissions);

    let ackSave = { ok: true, error: null };
    if (!getGroupAck(groupAcks, assignmentId, studentGroup.id)) {
      const newAck = {
        id: `grp_ack_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        assignmentId,
        groupId: studentGroup.id,
        acknowledgedBy: activeUser.id,
        acknowledgedAt: now,
      };
      const updatedGroupAcks = [...groupAcks, newAck];
      setGroupAcks(updatedGroupAcks);
      ackSave = saveGroupAcks(updatedGroupAcks);
    }

    if (!subSave.ok || !ackSave.ok) {
      setStorageError(subSave.error || ackSave.error);
    }

    showToast(
      `Group assignment submitted for ${studentGroup.name}! Submission ID: ${newSubmission.submissionId}`
    );
    return { ok: true, submission: newSubmission, error: null };
  };

  const acknowledgeIndividualAssignment = (assignmentId) => {
    if (!activeUser || activeUser.role !== 'student') {
      return { ok: false, error: 'Only students can acknowledge submissions.' };
    }

    const assignment = assignments.find((a) => a.id === assignmentId);
    if (!assignment || assignment.submissionType !== 'individual') {
      return { ok: false, error: 'Individual assignment not found.' };
    }

    const course = courses.find((c) => c.id === assignment.courseId);
    if (!course || !course.studentIds.includes(activeUser.id)) {
      return { ok: false, error: 'You are not enrolled in this course.' };
    }

    if (getIndividualAck(individualAcks, assignmentId, activeUser.id)) {
      return { ok: true, error: null };
    }

    const newAck = {
      id: `ind_ack_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      assignmentId,
      studentId: activeUser.id,
      acknowledgedAt: new Date().toISOString(),
    };

    const updatedAcks = [...individualAcks, newAck];
    setIndividualAcks(updatedAcks);
    const res = saveIndividualAcks(updatedAcks);
    if (!res.ok) setStorageError(res.error);
    showToast(`Submission acknowledged for "${assignment.title}"`);
    return { ok: true, ack: newAck, error: null };
  };

  const acknowledgeGroupAssignment = (assignmentId) => {
    if (!activeUser || activeUser.role !== 'student') {
      return { ok: false, error: 'Only students can acknowledge submissions.' };
    }

    const assignment = assignments.find((a) => a.id === assignmentId);
    if (!assignment || assignment.submissionType !== 'group') {
      return { ok: false, error: 'Group assignment not found.' };
    }

    const course = courses.find((c) => c.id === assignment.courseId);
    if (!course || !course.studentIds.includes(activeUser.id)) {
      return { ok: false, error: 'You are not enrolled in this course.' };
    }

    const studentGroup = getStudentGroupInCourse(
      groups,
      assignment.courseId,
      activeUser.id
    );
    if (!studentGroup) {
      return {
        ok: false,
        error:
          'You are not part of any group. Create or join one to submit this assignment.',
      };
    }

    if (studentGroup.leaderId !== activeUser.id) {
      return {
        ok: false,
        error: 'Only the group leader can acknowledge this group assignment.',
      };
    }

    if (getGroupAck(groupAcks, assignmentId, studentGroup.id)) {
      return { ok: true, error: null };
    }

    const newAck = {
      id: `grp_ack_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      assignmentId,
      groupId: studentGroup.id,
      acknowledgedBy: activeUser.id,
      acknowledgedAt: new Date().toISOString(),
    };

    const updatedGroupAcks = [...groupAcks, newAck];
    setGroupAcks(updatedGroupAcks);
    const res = saveGroupAcks(updatedGroupAcks);
    if (!res.ok) setStorageError(res.error);
    showToast(`Group submission acknowledged for ${studentGroup.name}`);
    return { ok: true, ack: newAck, error: null };
  };

  const createGroup = (courseId, groupName, options = {}) => {
    if (!activeUser || activeUser.role !== 'student') {
      return { ok: false, error: 'Only students can create groups.' };
    }

    const course = courses.find((c) => c.id === courseId);
    if (!course || !course.studentIds.includes(activeUser.id)) {
      return { ok: false, error: 'You are not enrolled in this course.' };
    }

    const existingMembership = getStudentGroupInCourse(
      groups,
      courseId,
      activeUser.id
    );
    if (existingMembership) {
      return {
        ok: false,
        error: `You are already a member of "${existingMembership.name}" in this course.`,
      };
    }

    const courseGroups = getGroupsForCourse(groups, courseId);
    const trimmedName = (groupName || '').trim();
    const validationErrors = validateGroupForm(
      { name: trimmedName },
      courseGroups
    );
    if (validationErrors.name) {
      return { ok: false, error: validationErrors.name };
    }

    const maxLimit = getCourseMaxGroupMembers(course);
    if (maxLimit < 1) {
      return { ok: false, error: 'This course does not permit group members.' };
    }

    const publishedCourseAssignments = getPublishedAssignmentsForCourse(
      assignments,
      courseId
    );
    const fallbackAssignment =
      publishedCourseAssignments.find((a) => a.submissionType === 'group') ||
      publishedCourseAssignments[0] ||
      null;
    const requestedAssignmentId = options.assignmentId
      ? publishedCourseAssignments.find((a) => a.id === options.assignmentId)
          ?.id || null
      : fallbackAssignment?.id || null;

    const newGroup = {
      id: `group_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      courseId,
      assignmentId: requestedAssignmentId,
      name: trimmedName,
      description: (options.description || '').trim(),
      leaderId: activeUser.id,
      memberIds: [activeUser.id],
      createdAt: new Date().toISOString(),
    };

    const updatedGroups = [...groups, newGroup];
    setGroups(updatedGroups);
    const res = saveGroups(updatedGroups);
    if (!res.ok) setStorageError(res.error);
    showToast(`Created group "${newGroup.name}" — you are the leader`);
    return { ok: true, group: newGroup, error: null };
  };

  const updateGroup = (groupId, { name, description, assignmentId }) => {
    if (!activeUser || activeUser.role !== 'student') {
      return { ok: false, error: 'Only students can manage groups.' };
    }

    const targetGroup = groups.find((g) => g.id === groupId);
    if (!targetGroup) {
      return { ok: false, error: 'Group not found.' };
    }

    if (targetGroup.leaderId !== activeUser.id) {
      return {
        ok: false,
        error: 'Only the Group Leader can edit this group.',
      };
    }

    const courseGroups = getGroupsForCourse(groups, targetGroup.courseId);
    const validationErrors = validateGroupForm(
      { name },
      courseGroups,
      targetGroup.id
    );
    if (validationErrors.name) {
      return { ok: false, error: validationErrors.name };
    }

    const publishedCourseAssignments = getPublishedAssignmentsForCourse(
      assignments,
      targetGroup.courseId
    );
    const resolvedAssignmentId = assignmentId
      ? publishedCourseAssignments.find((a) => a.id === assignmentId)?.id ||
        null
      : null;

    const updatedGroup = {
      ...targetGroup,
      name: name.trim(),
      description: (description || '').trim(),
      assignmentId: resolvedAssignmentId,
      updatedAt: new Date().toISOString(),
    };

    const updatedGroups = groups.map((g) =>
      g.id === groupId ? updatedGroup : g
    );
    setGroups(updatedGroups);
    const res = saveGroups(updatedGroups);
    if (!res.ok) setStorageError(res.error);
    showToast(`Updated group "${updatedGroup.name}"`);
    return { ok: true, group: updatedGroup, error: null };
  };

  const deleteGroup = (groupId) => {
    if (!activeUser || activeUser.role !== 'student') {
      return { ok: false, error: 'Only students can manage groups.' };
    }

    const targetGroup = groups.find((g) => g.id === groupId);
    if (!targetGroup) {
      return { ok: false, error: 'Group not found.' };
    }

    if (targetGroup.leaderId !== activeUser.id) {
      return {
        ok: false,
        error: 'Only the Group Leader can delete this group.',
      };
    }

    const hasSubmittedAssignment =
      groupSubmissions.some((s) => s.groupId === groupId) ||
      groupAcks.some((a) => a.groupId === groupId);
    if (hasSubmittedAssignment) {
      const msg =
        'Cannot delete this group because it already has a submitted assignment.';
      showToast(msg, 'error');
      return { ok: false, error: msg };
    }

    const hasActiveTaskActivity = groupTasks.some(
      (t) => t.groupId === groupId && t.status !== 'pending'
    );
    if (hasActiveTaskActivity) {
      const msg =
        'Cannot delete this group because members have tasks in progress or completed.';
      showToast(msg, 'error');
      return { ok: false, error: msg };
    }

    const updatedGroups = groups.filter((g) => g.id !== groupId);
    setGroups(updatedGroups);
    const grpRes = saveGroups(updatedGroups);

    const updatedTasks = groupTasks.filter((t) => t.groupId !== groupId);
    setGroupTasks(updatedTasks);
    const taskRes = saveGroupTasks(updatedTasks);

    const updatedNotifs = groupNotifications.filter(
      (n) => n.groupId !== groupId
    );
    setGroupNotifications(updatedNotifs);
    const notifRes = saveGroupNotifications(updatedNotifs);

    if (!grpRes.ok || !taskRes.ok || !notifRes.ok) {
      setStorageError(grpRes.error || taskRes.error || notifRes.error);
    }

    showToast(`Deleted group "${targetGroup.name}"`);
    return { ok: true, error: null };
  };

  const joinGroup = (groupId) => {
    if (!activeUser || activeUser.role !== 'student') {
      return { ok: false, error: 'Only students can join groups.' };
    }

    const targetGroup = groups.find((g) => g.id === groupId);
    if (!targetGroup) {
      return { ok: false, error: 'Group not found.' };
    }

    const course = courses.find((c) => c.id === targetGroup.courseId);
    if (!course || !course.studentIds.includes(activeUser.id)) {
      return { ok: false, error: 'You are not enrolled in this course.' };
    }

    if (targetGroup.memberIds.includes(activeUser.id)) {
      return {
        ok: false,
        error: `You are already a member of "${targetGroup.name}".`,
      };
    }

    const existingMembership = getStudentGroupInCourse(
      groups,
      targetGroup.courseId,
      activeUser.id
    );
    if (existingMembership) {
      const msg = `You already belong to "${existingMembership.name}" in this course.`;
      showToast(msg, 'error');
      return { ok: false, error: msg };
    }

    const maxLimit = getCourseMaxGroupMembers(course);
    if (targetGroup.memberIds.length >= maxLimit) {
      const msg = `This group is full. The maximum limit is ${maxLimit} members. Please join another available group.`;
      showToast(msg, 'error');
      return { ok: false, error: msg };
    }

    const updatedGroups = groups.map((group) =>
      group.id === groupId
        ? { ...group, memberIds: [...group.memberIds, activeUser.id] }
        : group
    );

    setGroups(updatedGroups);
    const res = saveGroups(updatedGroups);

    // Create privacy-safe Group Leader notification (student name only, never email)
    const publishedAssignments = getPublishedAssignmentsForCourse(
      assignments,
      course.id
    );
    const targetAssignment =
      (targetGroup.assignmentId &&
        publishedAssignments.find((a) => a.id === targetGroup.assignmentId)) ||
      publishedAssignments.find((a) => a.submissionType === 'group') ||
      publishedAssignments[0] ||
      null;
    const assignmentName =
      targetAssignment?.title || `${course.code} Group Assignment`;
    const newNotification = {
      id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      groupId: targetGroup.id,
      groupName: targetGroup.name,
      courseId: course.id,
      assignmentId: targetAssignment?.id || null,
      assignmentName,
      leaderId: targetGroup.leaderId,
      studentId: activeUser.id,
      studentName: activeUser.name,
      joinedAt: new Date().toISOString(),
      read: false,
    };

    const updatedNotifs = [newNotification, ...groupNotifications];
    setGroupNotifications(updatedNotifs);
    const notifRes = saveGroupNotifications(updatedNotifs);

    if (!res.ok || !notifRes.ok) {
      setStorageError(res.error || notifRes.error);
    }
    showToast(`Joined group "${targetGroup.name}"`);
    return { ok: true, notification: newNotification, error: null };
  };

  const markGroupNotificationRead = (notificationId) => {
    if (!activeUser || activeUser.role !== 'student') return;
    const updated = groupNotifications.map((n) =>
      n.id === notificationId && n.leaderId === activeUser.id
        ? { ...n, read: true }
        : n
    );
    setGroupNotifications(updated);
    saveGroupNotifications(updated);
  };

  const markAllGroupNotificationsRead = (groupId) => {
    if (!activeUser || activeUser.role !== 'student') return;
    const updated = groupNotifications.map((n) =>
      n.groupId === groupId && n.leaderId === activeUser.id
        ? { ...n, read: true }
        : n
    );
    setGroupNotifications(updated);
    saveGroupNotifications(updated);
  };

  const createGroupTask = (groupId, values) => {
    if (!activeUser || activeUser.role !== 'student') {
      return { ok: false, error: 'Only students can manage group tasks.' };
    }

    const group = groups.find((g) => g.id === groupId);
    if (!group) {
      return { ok: false, error: 'Group not found.' };
    }

    if (group.leaderId !== activeUser.id) {
      return {
        ok: false,
        error: 'Only the Group Leader can create and assign tasks.',
      };
    }

    const validationErrors = validateGroupTaskForm(values);
    if (Object.keys(validationErrors).length > 0) {
      return {
        ok: false,
        error: 'Please fill out all task fields validly.',
        validationErrors,
      };
    }

    if (!group.memberIds.includes(values.assignedTo)) {
      return {
        ok: false,
        error: 'Tasks can only be assigned to current members of this group.',
      };
    }

    const now = new Date().toISOString();
    const newTask = {
      id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      groupId: group.id,
      courseId: group.courseId,
      assignmentId: group.assignmentId || null,
      title: values.title.trim(),
      description: values.description.trim(),
      assignedTo: values.assignedTo,
      createdBy: activeUser.id,
      deadline: values.deadline,
      status: 'pending',
      progressNote: '',
      createdAt: now,
      updatedAt: now,
      completedAt: null,
    };

    const updatedTasks = [newTask, ...groupTasks];
    setGroupTasks(updatedTasks);
    const res = saveGroupTasks(updatedTasks);
    if (!res.ok) setStorageError(res.error);
    showToast(`Assigned task "${newTask.title}"`);
    return { ok: true, task: newTask, error: null };
  };

  const updateGroupTaskDetails = (taskId, values) => {
    if (!activeUser || activeUser.role !== 'student') {
      return { ok: false, error: 'Unauthorized.' };
    }

    const targetTask = groupTasks.find((t) => t.id === taskId);
    if (!targetTask) {
      return { ok: false, error: 'Task not found.' };
    }

    const group = groups.find((g) => g.id === targetTask.groupId);
    if (!group || group.leaderId !== activeUser.id) {
      return {
        ok: false,
        error: 'Only the Group Leader can update task details.',
      };
    }

    const validationErrors = validateGroupTaskForm(values);
    if (Object.keys(validationErrors).length > 0) {
      return {
        ok: false,
        error: 'Please fill out all task fields validly.',
        validationErrors,
      };
    }

    if (!group.memberIds.includes(values.assignedTo)) {
      return {
        ok: false,
        error: 'Tasks can only be assigned to current members of this group.',
      };
    }

    const updatedTasks = groupTasks.map((t) =>
      t.id === taskId
        ? {
            ...t,
            title: values.title.trim(),
            description: values.description.trim(),
            assignedTo: values.assignedTo,
            deadline: values.deadline,
            updatedAt: new Date().toISOString(),
          }
        : t
    );

    setGroupTasks(updatedTasks);
    const res = saveGroupTasks(updatedTasks);
    if (!res.ok) setStorageError(res.error);
    showToast(`Updated task "${values.title.trim()}"`);
    return { ok: true, error: null };
  };

  const deleteGroupTask = (taskId) => {
    if (!activeUser || activeUser.role !== 'student') {
      return { ok: false, error: 'Unauthorized.' };
    }
    const targetTask = groupTasks.find((t) => t.id === taskId);
    if (!targetTask) return { ok: false, error: 'Task not found.' };

    const group = groups.find((g) => g.id === targetTask.groupId);
    if (!group || group.leaderId !== activeUser.id) {
      return { ok: false, error: 'Only the Group Leader can delete tasks.' };
    }

    const updatedTasks = groupTasks.filter((t) => t.id !== taskId);
    setGroupTasks(updatedTasks);
    const res = saveGroupTasks(updatedTasks);
    if (!res.ok) setStorageError(res.error);
    showToast(`Removed task "${targetTask.title}"`);
    return { ok: true, error: null };
  };

  const updateGroupTaskProgress = (taskId, { status, progressNote }) => {
    if (!activeUser || activeUser.role !== 'student') {
      return { ok: false, error: 'Unauthorized.' };
    }

    const targetTask = groupTasks.find((t) => t.id === taskId);
    if (!targetTask) {
      return { ok: false, error: 'Task not found.' };
    }

    const group = groups.find((g) => g.id === targetTask.groupId);
    if (!group || !group.memberIds.includes(activeUser.id)) {
      return {
        ok: false,
        error: 'You can only access tasks belonging to your own group.',
      };
    }

    if (targetTask.assignedTo !== activeUser.id) {
      return {
        ok: false,
        error: 'You can only update progress for tasks assigned to you.',
      };
    }

    const validStatus =
      status === 'pending' || status === 'in_progress' || status === 'completed'
        ? status
        : targetTask.status;

    const now = new Date().toISOString();
    const updatedTasks = groupTasks.map((t) =>
      t.id === taskId
        ? {
            ...t,
            status: validStatus,
            progressNote:
              progressNote !== undefined
                ? String(progressNote).trim()
                : t.progressNote || '',
            updatedAt: now,
            completedAt:
              validStatus === 'completed' ? t.completedAt || now : null,
          }
        : t
    );

    setGroupTasks(updatedTasks);
    const res = saveGroupTasks(updatedTasks);
    if (!res.ok) setStorageError(res.error);
    showToast(`Updated task "${targetTask.title}" (${validStatus.replace('_', ' ')})`);
    return { ok: true, error: null };
  };

  const professorCourses = useMemo(
    () =>
      activeUser?.role === 'professor'
        ? getCoursesForProfessor(courses, activeUser.id)
        : [],
    [courses, activeUser]
  );

  const studentCourses = useMemo(
    () =>
      activeUser?.role === 'student'
        ? getCoursesForStudent(courses, activeUser.id)
        : [],
    [courses, activeUser]
  );

  const value = {
    users,
    courses,
    professorCourses,
    studentCourses,
    assignments,
    groups,
    groupTasks,
    groupNotifications,
    individualAcks,
    groupAcks,
    individualSubmissions,
    groupSubmissions,
    sessionToken,
    activeUser,
    theme,
    isLoading,
    storageError,
    toast,
    showToast,
    dismissToast: () => setToast(null),
    dismissStorageError: () => setStorageError(null),
    login,
    register,
    logout,
    toggleTheme,
    createCourse,
    updateCourse,
    deleteCourse,
    enrollInCourse,
    createAssignment,
    updateAssignment,
    submitIndividualAssignment,
    submitGroupAssignment,
    acknowledgeIndividualAssignment,
    acknowledgeGroupAssignment,
    createGroup,
    updateGroup,
    deleteGroup,
    joinGroup,
    markGroupNotificationRead,
    markAllGroupNotificationsRead,
    createGroupTask,
    updateGroupTaskDetails,
    deleteGroupTask,
    updateGroupTaskProgress,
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
