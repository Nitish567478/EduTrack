import {
  SEED_ASSIGNMENTS,
  SEED_COURSES,
  SEED_GROUP_ACKS,
  SEED_GROUP_SUBMISSIONS,
  SEED_GROUPS,
  SEED_INDIVIDUAL_ACKS,
  SEED_INDIVIDUAL_SUBMISSIONS,
  SEED_USERS,
} from '../data/seedData';
import {
  generateUniqueCourseCode,
  generateUniqueCourseId,
  generateUniqueStudentId,
  getCourseMaxGroupMembers,
} from '../utils/idGenerators';
import { parseSimulatedToken } from './authService';

export const STORAGE_KEYS = {
  USERS: 'edutrack_users',
  COURSES: 'edutrack_courses',
  ASSIGNMENTS: 'edutrack_assignments',
  GROUPS: 'edutrack_groups',
  GROUP_TASKS: 'edutrack_group_tasks',
  GROUP_NOTIFICATIONS: 'edutrack_group_notifications',
  INDIVIDUAL_ACKS: 'edutrack_individual_acks',
  GROUP_ACKS: 'edutrack_group_acks',
  INDIVIDUAL_SUBMISSIONS: 'edutrack_individual_submissions',
  GROUP_SUBMISSIONS: 'edutrack_group_submissions',
  SESSION_TOKEN: 'edutrack_session_token',
  THEME: 'edutrack_theme',
};

function getStorage() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage;
  } catch {
    return null;
  }
}

function isValidUser(user) {
  return (
    user &&
    typeof user === 'object' &&
    typeof user.id === 'string' &&
    typeof user.name === 'string' &&
    typeof user.email === 'string' &&
    typeof user.password === 'string' &&
    (user.role === 'student' || user.role === 'professor')
  );
}

function isValidCourse(course) {
  return (
    course &&
    typeof course === 'object' &&
    typeof course.code === 'string' &&
    typeof course.name === 'string' &&
    typeof course.professorId === 'string' &&
    Array.isArray(course.studentIds)
  );
}

function isValidAssignment(assignment) {
  return (
    assignment &&
    typeof assignment === 'object' &&
    typeof assignment.id === 'string' &&
    typeof assignment.courseId === 'string' &&
    typeof assignment.title === 'string' &&
    typeof assignment.description === 'string' &&
    typeof assignment.deadline === 'string' &&
    typeof assignment.oneDriveLink === 'string' &&
    (assignment.submissionType === 'individual' ||
      assignment.submissionType === 'group')
  );
}

function isValidGroup(group) {
  return (
    group &&
    typeof group === 'object' &&
    typeof group.id === 'string' &&
    typeof group.courseId === 'string' &&
    typeof group.name === 'string' &&
    typeof group.leaderId === 'string' &&
    Array.isArray(group.memberIds)
  );
}

function isValidIndividualAck(ack) {
  return (
    ack &&
    typeof ack === 'object' &&
    typeof ack.id === 'string' &&
    typeof ack.assignmentId === 'string' &&
    typeof ack.studentId === 'string' &&
    typeof ack.acknowledgedAt === 'string'
  );
}

function isValidGroupAck(ack) {
  return (
    ack &&
    typeof ack === 'object' &&
    typeof ack.id === 'string' &&
    typeof ack.assignmentId === 'string' &&
    typeof ack.groupId === 'string' &&
    typeof ack.acknowledgedBy === 'string' &&
    typeof ack.acknowledgedAt === 'string'
  );
}

function isValidIndividualSubmission(sub) {
  return (
    sub &&
    typeof sub === 'object' &&
    typeof sub.submissionId === 'string' &&
    typeof sub.assignmentId === 'string' &&
    typeof sub.courseId === 'string' &&
    typeof sub.studentId === 'string' &&
    typeof sub.projectDescription === 'string' &&
    typeof sub.submittedAt === 'string'
  );
}

function isValidGroupSubmission(sub) {
  return (
    sub &&
    typeof sub === 'object' &&
    typeof sub.submissionId === 'string' &&
    typeof sub.assignmentId === 'string' &&
    typeof sub.courseId === 'string' &&
    typeof sub.groupId === 'string' &&
    typeof sub.leaderId === 'string' &&
    typeof sub.projectDescription === 'string' &&
    typeof sub.submittedAt === 'string'
  );
}

function isValidGroupTask(task) {
  return (
    task &&
    typeof task === 'object' &&
    typeof task.id === 'string' &&
    typeof task.groupId === 'string' &&
    typeof task.title === 'string' &&
    typeof task.assignedTo === 'string' &&
    (task.status === 'pending' ||
      task.status === 'in_progress' ||
      task.status === 'completed')
  );
}

function isValidGroupNotification(notif) {
  return (
    notif &&
    typeof notif === 'object' &&
    typeof notif.id === 'string' &&
    typeof notif.groupId === 'string' &&
    typeof notif.leaderId === 'string' &&
    typeof notif.studentName === 'string' &&
    typeof notif.joinedAt === 'string'
  );
}

function cloneArray(items) {
  return items.map((item) => {
    const copy = { ...item };
    if (Array.isArray(item.studentIds)) {
      copy.studentIds = [...item.studentIds];
    }
    if (Array.isArray(item.memberIds)) {
      copy.memberIds = [...item.memberIds];
    }
    if (Array.isArray(item.members)) {
      copy.members = item.members.map((m) => ({ ...m }));
    }
    return copy;
  });
}

function readOrSeedCollection(storage, key, fallbackData, validator) {
  try {
    const raw = storage.getItem(key);
    if (raw === null) {
      const seeded = cloneArray(fallbackData);
      storage.setItem(key, JSON.stringify(seeded));
      return { data: seeded, recovered: false };
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every(validator)) {
      return { data: parsed, recovered: false };
    }
    throw new Error(`Malformed data for ${key}`);
  } catch {
    const seeded = cloneArray(fallbackData);
    try {
      storage.setItem(key, JSON.stringify(seeded));
    } catch {
      // Ignore storage quota/write errors
    }
    return { data: seeded, recovered: true };
  }
}

function normalizeUsers(users, storage) {
  let changed = false;
  const result = [];
  for (const user of users) {
    if (user.role === 'student' && (!user.studentId || typeof user.studentId !== 'string')) {
      const studentId = generateUniqueStudentId([...result, ...users]);
      result.push({ ...user, studentId });
      changed = true;
    } else {
      result.push(user);
    }
  }
  if (changed && storage) {
    try {
      storage.setItem(STORAGE_KEYS.USERS, JSON.stringify(result));
    } catch {
      // Ignore quota failure
    }
  }
  return result;
}

function normalizeCourses(courses, storage) {
  let changed = false;
  const result = [];
  for (const course of courses) {
    const hasValidId =
      typeof course.id === 'string' && course.id.trim().length > 0;
    const id = hasValidId
      ? course.id
      : generateUniqueCourseId([...result, ...courses]);
    const hasValidCode =
      typeof course.code === 'string' && course.code.trim().length > 0;
    const code = hasValidCode
      ? course.code
      : generateUniqueCourseCode([...result, ...courses]);
    const maxGroupMembers = getCourseMaxGroupMembers(course);

    if (!hasValidId || !hasValidCode || course.maxGroupMembers !== maxGroupMembers) {
      changed = true;
      result.push({ ...course, id, code, maxGroupMembers });
    } else {
      result.push(course);
    }
  }
  if (changed && storage) {
    try {
      storage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(result));
    } catch {
      // Ignore quota failure
    }
  }
  return result;
}

function normalizeAssignments(assignments, storage) {
  let changed = false;
  const result = assignments.map((assignment) => {
    if (assignment.status !== 'published' && assignment.status !== 'draft') {
      changed = true;
      return { ...assignment, status: 'published' };
    }
    return assignment;
  });
  if (changed && storage) {
    try {
      storage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(result));
    } catch {
      // Ignore quota failure
    }
  }
  return result;
}

export function loadAppData() {
  const storage = getStorage();
  if (!storage) {
    return {
      users: cloneArray(SEED_USERS),
      courses: cloneArray(SEED_COURSES),
      assignments: cloneArray(SEED_ASSIGNMENTS),
      groups: cloneArray(SEED_GROUPS),
      groupTasks: [],
      groupNotifications: [],
      individualAcks: cloneArray(SEED_INDIVIDUAL_ACKS),
      groupAcks: cloneArray(SEED_GROUP_ACKS),
      individualSubmissions: cloneArray(SEED_INDIVIDUAL_SUBMISSIONS),
      groupSubmissions: cloneArray(SEED_GROUP_SUBMISSIONS),
      sessionToken: null,
      activeUserId: null,
      theme: 'light',
      storageError:
        'Browser storage is unavailable. Changes will persist for this session only.',
    };
  }

  let hadRecovery = false;

  const usersRes = readOrSeedCollection(
    storage,
    STORAGE_KEYS.USERS,
    SEED_USERS,
    isValidUser
  );
  if (usersRes.recovered) hadRecovery = true;
  const normalizedUsers = normalizeUsers(usersRes.data, storage);

  const coursesRes = readOrSeedCollection(
    storage,
    STORAGE_KEYS.COURSES,
    SEED_COURSES,
    isValidCourse
  );
  if (coursesRes.recovered) hadRecovery = true;
  const normalizedCourses = normalizeCourses(coursesRes.data, storage);

  const assignmentsRes = readOrSeedCollection(
    storage,
    STORAGE_KEYS.ASSIGNMENTS,
    SEED_ASSIGNMENTS,
    isValidAssignment
  );
  if (assignmentsRes.recovered) hadRecovery = true;
  const normalizedAssignments = normalizeAssignments(assignmentsRes.data, storage);

  const groupsRes = readOrSeedCollection(
    storage,
    STORAGE_KEYS.GROUPS,
    SEED_GROUPS,
    isValidGroup
  );
  if (groupsRes.recovered) hadRecovery = true;

  const groupTasksRes = readOrSeedCollection(
    storage,
    STORAGE_KEYS.GROUP_TASKS,
    [],
    isValidGroupTask
  );
  if (groupTasksRes.recovered) hadRecovery = true;

  const groupNotifsRes = readOrSeedCollection(
    storage,
    STORAGE_KEYS.GROUP_NOTIFICATIONS,
    [],
    isValidGroupNotification
  );
  if (groupNotifsRes.recovered) hadRecovery = true;

  const indAcksRes = readOrSeedCollection(
    storage,
    STORAGE_KEYS.INDIVIDUAL_ACKS,
    SEED_INDIVIDUAL_ACKS,
    isValidIndividualAck
  );
  if (indAcksRes.recovered) hadRecovery = true;

  const grpAcksRes = readOrSeedCollection(
    storage,
    STORAGE_KEYS.GROUP_ACKS,
    SEED_GROUP_ACKS,
    isValidGroupAck
  );
  if (grpAcksRes.recovered) hadRecovery = true;

  const indSubsRes = readOrSeedCollection(
    storage,
    STORAGE_KEYS.INDIVIDUAL_SUBMISSIONS,
    SEED_INDIVIDUAL_SUBMISSIONS,
    isValidIndividualSubmission
  );
  if (indSubsRes.recovered) hadRecovery = true;

  const grpSubsRes = readOrSeedCollection(
    storage,
    STORAGE_KEYS.GROUP_SUBMISSIONS,
    SEED_GROUP_SUBMISSIONS,
    isValidGroupSubmission
  );
  if (grpSubsRes.recovered) hadRecovery = true;

  let sessionToken = null;
  let activeUserId = null;

  try {
    const rawToken = storage.getItem(STORAGE_KEYS.SESSION_TOKEN);
    if (rawToken) {
      const payload = parseSimulatedToken(rawToken);
      const matchedUser = payload
        ? normalizedUsers.find(
            (u) => u.id === payload.sub && u.role === payload.role
          )
        : null;
      if (matchedUser) {
        sessionToken = rawToken;
        activeUserId = matchedUser.id;
      } else {
        storage.removeItem(STORAGE_KEYS.SESSION_TOKEN);
      }
    }
  } catch {
    sessionToken = null;
    activeUserId = null;
  }

  let theme = 'light';
  try {
    const storedTheme = storage.getItem(STORAGE_KEYS.THEME);
    if (storedTheme === 'dark' || storedTheme === 'light') {
      theme = storedTheme;
    }
  } catch {
    theme = 'light';
  }

  return {
    users: normalizedUsers,
    courses: normalizedCourses,
    assignments: normalizedAssignments,
    groups: groupsRes.data,
    groupTasks: groupTasksRes.data,
    groupNotifications: groupNotifsRes.data,
    individualAcks: indAcksRes.data,
    groupAcks: grpAcksRes.data,
    individualSubmissions: indSubsRes.data,
    groupSubmissions: grpSubsRes.data,
    sessionToken,
    activeUserId,
    theme,
    storageError: hadRecovery
      ? 'Some stored data was malformed and has been safely restored to defaults.'
      : null,
  };
}

function saveCollection(key, data, errorMsg) {
  const storage = getStorage();
  if (!storage) {
    return { ok: false, error: 'Browser storage is unavailable.' };
  }
  try {
    storage.setItem(key, JSON.stringify(data));
    return { ok: true, error: null };
  } catch {
    return { ok: false, error: errorMsg };
  }
}

export const saveUsers = (users) =>
  saveCollection(STORAGE_KEYS.USERS, users, 'Could not save user accounts.');

export const saveCourses = (courses) =>
  saveCollection(STORAGE_KEYS.COURSES, courses, 'Could not save courses.');

export const saveAssignments = (assignments) =>
  saveCollection(
    STORAGE_KEYS.ASSIGNMENTS,
    assignments,
    'Could not save assignments.'
  );

export const saveGroups = (groups) =>
  saveCollection(STORAGE_KEYS.GROUPS, groups, 'Could not save groups.');

export const saveGroupTasks = (tasks) =>
  saveCollection(
    STORAGE_KEYS.GROUP_TASKS,
    tasks,
    'Could not save group project tasks.'
  );

export const saveGroupNotifications = (notifications) =>
  saveCollection(
    STORAGE_KEYS.GROUP_NOTIFICATIONS,
    notifications,
    'Could not save group notifications.'
  );

export const saveIndividualAcks = (acks) =>
  saveCollection(
    STORAGE_KEYS.INDIVIDUAL_ACKS,
    acks,
    'Could not save acknowledgements.'
  );

export const saveGroupAcks = (acks) =>
  saveCollection(
    STORAGE_KEYS.GROUP_ACKS,
    acks,
    'Could not save group acknowledgements.'
  );

export const saveIndividualSubmissions = (submissions) =>
  saveCollection(
    STORAGE_KEYS.INDIVIDUAL_SUBMISSIONS,
    submissions,
    'Could not save individual submissions.'
  );

export const saveGroupSubmissions = (submissions) =>
  saveCollection(
    STORAGE_KEYS.GROUP_SUBMISSIONS,
    submissions,
    'Could not save group submissions.'
  );

export function saveSessionToken(token) {
  const storage = getStorage();
  if (!storage) {
    return { ok: false, error: 'Browser storage is unavailable.' };
  }
  try {
    if (token) {
      storage.setItem(STORAGE_KEYS.SESSION_TOKEN, token);
    } else {
      storage.removeItem(STORAGE_KEYS.SESSION_TOKEN);
    }
    return { ok: true, error: null };
  } catch {
    return { ok: false, error: 'Could not update session token.' };
  }
}

export function readStoredSessionUserId(users) {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const token = storage.getItem(STORAGE_KEYS.SESSION_TOKEN);
    const payload = parseSimulatedToken(token);
    if (!payload) return null;
    if (Array.isArray(users) && users.length > 0) {
      const matched = users.find(
        (u) => u.id === payload.sub && u.role === payload.role
      );
      return matched ? matched.id : null;
    }
    return payload.sub;
  } catch {
    return null;
  }
}

export function saveTheme(theme) {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.THEME, theme);
  } catch {
    // Ignore theme write failure
  }
}
