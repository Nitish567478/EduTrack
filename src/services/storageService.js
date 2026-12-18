import { SEED_ASSIGNMENTS, SEED_USERS } from '../data/seedData';

export const STORAGE_KEYS = {
  USERS: 'joineazy_users',
  ASSIGNMENTS: 'joineazy_assignments',
  ACTIVE_USER: 'joineazy_active_user',
  THEME: 'joineazy_theme',
};

const SEED_USER_BY_ID = new Map(SEED_USERS.map((user) => [user.id, user]));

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
    (user.role === 'admin' || user.role === 'student')
  );
}

function isValidAssignment(assignment) {
  return (
    assignment &&
    typeof assignment === 'object' &&
    typeof assignment.id === 'string' &&
    typeof assignment.title === 'string' &&
    typeof assignment.description === 'string' &&
    typeof assignment.dueDate === 'string' &&
    typeof assignment.driveUrl === 'string' &&
    typeof assignment.createdBy === 'string' &&
    Array.isArray(assignment.assignedStudentIds) &&
    assignment.submissions &&
    typeof assignment.submissions === 'object' &&
    !Array.isArray(assignment.submissions)
  );
}

function cloneSeedUsers() {
  return SEED_USERS.map((user) => ({ ...user }));
}

function cloneSeedAssignments() {
  return SEED_ASSIGNMENTS.map((assignment) => ({
    ...assignment,
    assignedStudentIds: [...assignment.assignedStudentIds],
    submissions: Object.fromEntries(
      Object.entries(assignment.submissions).map(([studentId, rec]) => [
        studentId,
        {
          ...rec,
          ...(rec.studentProfile
            ? { studentProfile: { ...rec.studentProfile } }
            : {}),
        },
      ])
    ),
  }));
}

/**
 * Migrates previously persisted generic user names/emails in localStorage to
 * canonical user identities while preserving IDs, roles, and custom records.
 */
function migrateStoredUsers(parsedUsers) {
  let changed = false;
  const migrated = parsedUsers.map((user) => {
    const canonical = SEED_USER_BY_ID.get(user.id);
    if (
      canonical &&
      (user.name !== canonical.name || user.email !== canonical.email)
    ) {
      changed = true;
      return {
        ...user,
        name: canonical.name,
        email: canonical.email,
      };
    }
    return user;
  });
  return { users: migrated, changed };
}

/**
 * Migrates embedded studentProfile snapshots inside existing assignments so
 * previously stored generic names/emails never reappear in submission reviews.
 */
function migrateStoredAssignments(parsedAssignments, users) {
  const userById = new Map(users.map((u) => [u.id, u]));
  let changed = false;

  const migrated = parsedAssignments.map((assignment) => {
    let submissionsChanged = false;
    const nextSubmissions = {};

    for (const [studentId, record] of Object.entries(assignment.submissions)) {
      const canonicalUser = userById.get(studentId);
      if (
        record &&
        record.studentProfile &&
        canonicalUser &&
        (record.studentProfile.name !== canonicalUser.name ||
          record.studentProfile.email !== canonicalUser.email)
      ) {
        submissionsChanged = true;
        changed = true;
        nextSubmissions[studentId] = {
          ...record,
          studentProfile: {
            ...record.studentProfile,
            name: canonicalUser.name,
            email: canonicalUser.email,
          },
        };
      } else {
        nextSubmissions[studentId] = record;
      }
    }

    if (!submissionsChanged) return assignment;
    return {
      ...assignment,
      submissions: nextSubmissions,
    };
  });

  return { assignments: migrated, changed };
}

/**
 * Loads persisted users, assignments, active user ID, and theme.
 * Initializes missing keys from seed data without overwriting valid existing data.
 * Migrates legacy user profiles safely and recovers if JSON is malformed.
 */
export function loadAppData() {
  const storage = getStorage();
  if (!storage) {
    return {
      users: cloneSeedUsers(),
      assignments: cloneSeedAssignments(),
      activeUserId: null,
      theme: 'light',
      storageError:
        'Offline persistence is unavailable. Changes will remain active for this session.',
    };
  }

  let storageError = null;
  let users = null;
  let assignments = null;
  let activeUserId = null;
  let theme = 'light';

  try {
    const rawUsers = storage.getItem(STORAGE_KEYS.USERS);
    if (rawUsers === null) {
      users = cloneSeedUsers();
      storage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    } else {
      const parsedUsers = JSON.parse(rawUsers);
      if (
        Array.isArray(parsedUsers) &&
        parsedUsers.length > 0 &&
        parsedUsers.every(isValidUser)
      ) {
        const migration = migrateStoredUsers(parsedUsers);
        users = migration.users;
        if (migration.changed) {
          storage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
        }
      } else {
        throw new Error('Invalid users payload');
      }
    }
  } catch {
    users = cloneSeedUsers();
    storageError =
      'Stored profile data could not be read and has been restored to defaults.';
    try {
      storage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    } catch {
      // Ignore write failure
    }
  }

  try {
    const rawAssignments = storage.getItem(STORAGE_KEYS.ASSIGNMENTS);
    if (rawAssignments === null) {
      assignments = cloneSeedAssignments();
      storage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(assignments));
    } else {
      const parsedAssignments = JSON.parse(rawAssignments);
      if (
        Array.isArray(parsedAssignments) &&
        parsedAssignments.every(isValidAssignment)
      ) {
        const migration = migrateStoredAssignments(parsedAssignments, users);
        assignments = migration.assignments;
        if (migration.changed) {
          storage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(assignments));
        }
      } else {
        throw new Error('Invalid assignments payload');
      }
    }
  } catch {
    assignments = cloneSeedAssignments();
    storageError =
      'Stored assignment data could not be read and has been restored to defaults.';
    try {
      storage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(assignments));
    } catch {
      // Ignore write failure
    }
  }

  try {
    const rawActiveUser = storage.getItem(STORAGE_KEYS.ACTIVE_USER);
    if (rawActiveUser) {
      const matched = users.find((u) => u.id === rawActiveUser);
      if (matched) {
        activeUserId = matched.id;
      } else {
        storage.removeItem(STORAGE_KEYS.ACTIVE_USER);
      }
    }
  } catch {
    activeUserId = null;
  }

  try {
    const storedTheme = storage.getItem(STORAGE_KEYS.THEME);
    if (storedTheme === 'dark' || storedTheme === 'light') {
      theme = storedTheme;
    }
  } catch {
    theme = 'light';
  }

  return {
    users,
    assignments,
    activeUserId,
    theme,
    storageError,
  };
}

export function saveAssignments(assignments) {
  const storage = getStorage();
  if (!storage) {
    return { ok: false, error: 'Offline persistence is unavailable.' };
  }
  try {
    storage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(assignments));
    return { ok: true, error: null };
  } catch {
    return {
      ok: false,
      error: 'Could not save assignment changes.',
    };
  }
}

export function readStoredActiveUserId() {
  const storage = getStorage();
  if (!storage) return null;
  try {
    return storage.getItem(STORAGE_KEYS.ACTIVE_USER) || null;
  } catch {
    return null;
  }
}

export function saveActiveUserId(userId) {
  const storage = getStorage();
  if (!storage) {
    return { ok: false, error: 'Offline persistence is unavailable.' };
  }
  try {
    if (userId) {
      storage.setItem(STORAGE_KEYS.ACTIVE_USER, userId);
    } else {
      storage.removeItem(STORAGE_KEYS.ACTIVE_USER);
    }
    return { ok: true, error: null };
  } catch {
    return {
      ok: false,
      error: 'Could not update your active session.',
    };
  }
}

export function saveTheme(theme) {
  const storage = getStorage();
  if (!storage) return { ok: false, error: null };
  try {
    storage.setItem(STORAGE_KEYS.THEME, theme);
    return { ok: true, error: null };
  } catch {
    return { ok: false, error: null };
  }
}

export function resetDemoStorage() {
  const users = cloneSeedUsers();
  const assignments = cloneSeedAssignments();
  const storage = getStorage();

  if (!storage) {
    return {
      users,
      assignments,
      error:
        'Offline persistence is unavailable; reset applied for this session.',
    };
  }

  try {
    storage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    storage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(assignments));
    return { users, assignments, error: null };
  } catch {
    return {
      users,
      assignments,
      error: 'Could not reset workspace data.',
    };
  }
}
