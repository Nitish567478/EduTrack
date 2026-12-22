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
  saveGroupSubmissions,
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
  getIndividualAck,
  getIndividualSubmission,
  getStudentGroupInCourse,
} from '../utils/calculations';
import {
  generateUniqueCourseCode,
  generateUniqueCourseId,
  generateUniqueStudentId,
  generateUniqueSubmissionId,
  getCourseMaxGroupMembers,
} from '../utils/idGenerators';
import { validateSubmissionForm } from '../utils/validators';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [groups, setGroups] = useState([]);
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

  const createGroup = (courseId, groupName) => {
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

    const trimmedName = (groupName || '').trim();
    if (!trimmedName) {
      return { ok: false, error: 'Group name is required.' };
    }

    const maxLimit = getCourseMaxGroupMembers(course);
    if (maxLimit < 1) {
      return { ok: false, error: 'This course does not permit group members.' };
    }

    const newGroup = {
      id: `group_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      courseId,
      name: trimmedName,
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
    if (!res.ok) setStorageError(res.error);
    showToast(`Joined group "${targetGroup.name}"`);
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
    enrollInCourse,
    createAssignment,
    updateAssignment,
    submitIndividualAssignment,
    submitGroupAssignment,
    acknowledgeIndividualAssignment,
    acknowledgeGroupAssignment,
    createGroup,
    joinGroup,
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
