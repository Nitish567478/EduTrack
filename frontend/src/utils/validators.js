const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const SUBMISSION_WORD_LIMITS = {
  individual: { min: 30, max: 500 },
  group: { min: 30, max: 1000 },
};

export function countWords(value) {
  if (!value || typeof value !== 'string') return 0;
  const trimmed = value.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function isValidEmail(value) {
  if (!value || typeof value !== 'string') return false;
  return EMAIL_REGEX.test(value.trim());
}

/**
 * Validates whether a string is a valid HTTP or HTTPS URL.
 */
export function isValidHttpUrl(value) {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidGitHubUrl(value) {
  if (!isValidHttpUrl(value)) return false;
  try {
    const host = new URL(value.trim()).hostname.toLowerCase();
    return host === 'github.com' || host.endsWith('.github.com');
  } catch {
    return false;
  }
}

export function isValidGoogleDriveUrl(value) {
  if (!isValidHttpUrl(value)) return false;
  try {
    const host = new URL(value.trim()).hostname.toLowerCase();
    return (
      host === 'drive.google.com' ||
      host.endsWith('.drive.google.com') ||
      host === 'docs.google.com'
    );
  } catch {
    return false;
  }
}

/**
 * Validates OneDrive / Google Drive / Microsoft SharePoint assignment links.
 */
export function isValidOneDriveUrl(value) {
  if (!isValidHttpUrl(value)) return false;
  try {
    const parsed = new URL(value.trim());
    const host = parsed.hostname.toLowerCase();
    return (
      host.includes('onedrive') ||
      host === '1drv.ms' ||
      host.includes('sharepoint.com') ||
      host.includes('drive.google.com') ||
      host.includes('docs.google.com') ||
      parsed.protocol === 'https:'
    );
  } catch {
    return false;
  }
}

export function validateLoginForm(values) {
  const errors = {};
  if (!values.email || !values.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!values.password || !values.password.trim()) {
    errors.password = 'Password is required.';
  }

  return errors;
}

export function validateRegisterForm(values, existingUsers = []) {
  const errors = {};

  if (!values.name || !values.name.trim()) {
    errors.name = 'Full name is required.';
  } else if (values.name.trim().length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }

  if (!values.email || !values.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.';
  } else {
    const normalized = values.email.trim().toLowerCase();
    if (existingUsers.some((u) => u.email.toLowerCase() === normalized)) {
      errors.email = 'An account with this email already exists.';
    }
  }

  if (!values.password) {
    errors.password = 'Password is required.';
  } else if (values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Confirm your password.';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (values.role !== 'student' && values.role !== 'professor') {
    errors.role = 'Please choose either Student or Professor.';
  }

  return errors;
}

export function validateCourseForm(values) {
  const errors = {};

  if (!values.name || !values.name.trim()) {
    errors.name = 'Course name is required.';
  }

  if (!values.semester || !values.semester.trim()) {
    errors.semester = 'Semester is required.';
  }

  const parsedLimit = Number(values.maxGroupMembers);
  if (
    values.maxGroupMembers === '' ||
    values.maxGroupMembers === null ||
    values.maxGroupMembers === undefined ||
    !Number.isInteger(parsedLimit) ||
    parsedLimit < 1 ||
    parsedLimit > 50
  ) {
    errors.maxGroupMembers =
      'Maximum group members must be a whole number between 1 and 50.';
  }

  return errors;
}

export function validateAssignmentForm(values) {
  const errors = {};

  if (!values.title || !values.title.trim()) {
    errors.title = 'Assignment title is required.';
  } else if (values.title.trim().length > 140) {
    errors.title = 'Title must be 140 characters or fewer.';
  }

  if (!values.description || !values.description.trim()) {
    errors.description = 'Assignment instructions or description is required.';
  }

  if (!values.deadline || Number.isNaN(new Date(values.deadline).getTime())) {
    errors.deadline = 'A valid deadline date and time is required.';
  }

  if (!values.oneDriveLink || !values.oneDriveLink.trim()) {
    errors.oneDriveLink = 'Google Drive assignment link is required.';
  } else if (!isValidOneDriveUrl(values.oneDriveLink)) {
    errors.oneDriveLink =
      'Enter a valid Google Drive or resource URL (e.g., https://drive.google.com/...).';
  }

  if (
    values.submissionType !== 'individual' &&
    values.submissionType !== 'group'
  ) {
    errors.submissionType = 'Choose Individual or Group submission type.';
  }

  return errors;
}

export function validateGroupForm(
  values,
  courseGroups = [],
  editingGroupId = null
) {
  const errors = {};
  const trimmed = (values.name || '').trim();

  if (!trimmed) {
    errors.name = 'Group name is required.';
  } else if (trimmed.length < 2) {
    errors.name = 'Group name must be at least 2 characters.';
  } else if (
    courseGroups.some(
      (g) =>
        g.id !== editingGroupId &&
        g.name.toLowerCase() === trimmed.toLowerCase()
    )
  ) {
    errors.name = 'A group with this name already exists in this course.';
  }

  return errors;
}

export function validateGroupTaskForm(values) {
  const errors = {};

  if (!values.title || !values.title.trim()) {
    errors.title = 'Task title is required.';
  } else if (values.title.trim().length > 120) {
    errors.title = 'Task title must be 120 characters or fewer.';
  }

  if (!values.description || !values.description.trim()) {
    errors.description = 'Task description is required.';
  }

  if (!values.assignedTo) {
    errors.assignedTo = 'Please assign this task to a group member.';
  }

  if (!values.deadline || Number.isNaN(new Date(values.deadline).getTime())) {
    errors.deadline = 'Please provide a valid task deadline.';
  }

  return errors;
}

export function validateSubmissionForm(values, submissionType = 'individual') {
  const errors = {};
  const limits =
    SUBMISSION_WORD_LIMITS[submissionType] || SUBMISSION_WORD_LIMITS.individual;

  const description = (values.projectDescription || '').trim();
  const words = countWords(description);

  if (!description) {
    errors.projectDescription = 'Project description is required.';
  } else if (words < limits.min) {
    errors.projectDescription = `Project description must contain at least ${limits.min} words (currently ${words} words).`;
  } else if (words > limits.max) {
    errors.projectDescription = `Project description cannot exceed ${limits.max} words (currently ${words} words).`;
  }

  const github = (values.githubUrl || '').trim();
  if (!github) {
    errors.githubUrl = 'GitHub Repository URL is required.';
  } else if (!isValidGitHubUrl(github)) {
    errors.githubUrl =
      'Enter a valid GitHub repository URL (e.g., https://github.com/username/repository).';
  }

  const drive = (values.driveUrl || '').trim();
  if (!drive) {
    errors.driveUrl = 'Google Drive Link is required.';
  } else if (!isValidGoogleDriveUrl(drive)) {
    errors.driveUrl =
      'Enter a valid Google Drive folder or document URL (e.g., https://drive.google.com/...).';
  }

  const live = (values.liveUrl || '').trim();
  if (live && !isValidHttpUrl(live)) {
    errors.liveUrl =
      'Enter a valid deployed project URL starting with http:// or https://.';
  }

  return errors;
}
