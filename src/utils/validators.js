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

/**
 * Validates assignment create/edit form inputs and returns an error map.
 * Only allows Student user IDs in assignedStudentIds.
 */
export function validateAssignmentForm(values, validStudentIds = []) {
  const errors = {};
  const studentSet = new Set(validStudentIds);

  if (!values.title || !values.title.trim()) {
    errors.title = 'Assignment title is required.';
  } else if (values.title.trim().length > 120) {
    errors.title = 'Title must be 120 characters or fewer.';
  }

  if (!values.description || !values.description.trim()) {
    errors.description = 'Description is required.';
  }

  if (!values.dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(values.dueDate)) {
    errors.dueDate = 'A valid due date is required.';
  }

  if (!values.driveUrl || !values.driveUrl.trim()) {
    errors.driveUrl = 'External Drive / submission URL is required.';
  } else if (!isValidHttpUrl(values.driveUrl)) {
    errors.driveUrl = 'Enter a valid URL starting with http:// or https://.';
  }

  if (values.audienceType === 'selected') {
    const filteredIds = (values.selectedStudentIds || []).filter((id) =>
      studentSet.has(id)
    );
    if (filteredIds.length === 0) {
      errors.selectedStudentIds = 'Select at least one student for this assignment.';
    }
  } else if (values.audienceType !== 'all') {
    errors.audienceType = 'Choose a valid assignment audience.';
  } else if (studentSet.size === 0) {
    errors.selectedStudentIds = 'No students are available to assign.';
  }

  return errors;
}

export const SUBMISSION_DESCRIPTION_MIN = 30;
export const SUBMISSION_DESCRIPTION_MAX = 500;

/**
 * Validates Student assignment submission details before final confirmation.
 * Live Project URL is optional; when provided, it must be a valid http(s) URL.
 */
export function validateSubmissionForm(values) {
  const errors = {};

  if (!values.githubUrl || !values.githubUrl.trim()) {
    errors.githubUrl = 'GitHub repository URL is required.';
  } else if (!isValidHttpUrl(values.githubUrl)) {
    errors.githubUrl = 'Enter a valid URL starting with http:// or https://.';
  }

  if (values.liveUrl && values.liveUrl.trim() && !isValidHttpUrl(values.liveUrl)) {
    errors.liveUrl = 'Enter a valid URL starting with http:// or https://.';
  }

  if (!values.driveUrl || !values.driveUrl.trim()) {
    errors.driveUrl = 'Google Drive submission URL is required.';
  } else if (!isValidHttpUrl(values.driveUrl)) {
    errors.driveUrl = 'Enter a valid URL starting with http:// or https://.';
  }

  const trimmedDescription = (values.description || '').trim();
  if (!trimmedDescription) {
    errors.description = 'Submission description is required.';
  } else if (trimmedDescription.length < SUBMISSION_DESCRIPTION_MIN) {
    errors.description = `Submission description must be at least ${SUBMISSION_DESCRIPTION_MIN} characters.`;
  } else if (trimmedDescription.length > SUBMISSION_DESCRIPTION_MAX) {
    errors.description = `Submission description must be ${SUBMISSION_DESCRIPTION_MAX} characters or fewer.`;
  }

  return errors;
}
