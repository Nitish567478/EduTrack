const DEFAULT_MAX_GROUP_MEMBERS = 5;

export function getCourseMaxGroupMembers(course) {
  const value = Number(course?.maxGroupMembers);
  if (Number.isInteger(value) && value >= 1) {
    return value;
  }
  return DEFAULT_MAX_GROUP_MEMBERS;
}

/**
 * Generates a unique readable Course Code in the format EDU-YYYY-001.
 */
export function generateUniqueCourseCode(existingCourses = []) {
  const year = new Date().getFullYear();
  const existingCodes = new Set(
    (existingCourses || []).map((c) => c?.code?.toUpperCase()).filter(Boolean)
  );

  let maxNum = 0;
  const pattern = /^EDU-(\d{4})-(\d+)$/i;
  for (const code of existingCodes) {
    const match = pattern.exec(code);
    if (match) {
      const parsed = Number.parseInt(match[2], 10);
      if (!Number.isNaN(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }

  let nextNum = maxNum + 1;
  let candidate = `EDU-${year}-${String(nextNum).padStart(3, '0')}`;
  while (existingCodes.has(candidate)) {
    nextNum += 1;
    candidate = `EDU-${year}-${String(nextNum).padStart(3, '0')}`;
  }
  return candidate;
}

/**
 * Generates a unique internal Course ID.
 */
export function generateUniqueCourseId(existingCourses = []) {
  const year = new Date().getFullYear();
  const existingIds = new Set(
    (existingCourses || []).map((c) => c?.id).filter(Boolean)
  );

  let maxNum = 0;
  const pattern = /^COURSE-(\d{4})-A(\d+)$/i;
  for (const id of existingIds) {
    const match = pattern.exec(id);
    if (match) {
      const parsed = Number.parseInt(match[2], 10);
      if (!Number.isNaN(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }

  let nextNum = maxNum + 1;
  let candidate = `COURSE-${year}-A${String(nextNum).padStart(3, '0')}`;
  while (existingIds.has(candidate)) {
    nextNum += 1;
    candidate = `COURSE-${year}-A${String(nextNum).padStart(3, '0')}`;
  }
  return candidate;
}

/**
 * Generates a unique persistent Student ID in the format STU-YYYY-001.
 */
export function generateUniqueStudentId(existingUsers = []) {
  const year = new Date().getFullYear();
  const existingStudentIds = new Set(
    (existingUsers || []).map((u) => u?.studentId).filter(Boolean)
  );

  let maxNum = 0;
  const pattern = /^STU-(\d{4})-(\d+)$/i;
  for (const sid of existingStudentIds) {
    const match = pattern.exec(sid);
    if (match) {
      const parsed = Number.parseInt(match[2], 10);
      if (!Number.isNaN(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }

  let nextNum = maxNum + 1;
  let candidate = `STU-${year}-${String(nextNum).padStart(3, '0')}`;
  while (existingStudentIds.has(candidate)) {
    nextNum += 1;
    candidate = `STU-${year}-${String(nextNum).padStart(3, '0')}`;
  }
  return candidate;
}

/**
 * Generates a unique Submission ID across individual and group submissions (e.g. SUB-2026-0001).
 */
export function generateUniqueSubmissionId(
  individualSubmissions = [],
  groupSubmissions = []
) {
  const year = new Date().getFullYear();
  const existingIds = new Set(
    [...(individualSubmissions || []), ...(groupSubmissions || [])]
      .map((s) => s?.submissionId || s?.id)
      .filter(Boolean)
  );

  let maxNum = 0;
  const pattern = /^SUB-(\d{4})-(\d+)$/i;
  for (const id of existingIds) {
    const match = pattern.exec(id);
    if (match) {
      const parsed = Number.parseInt(match[2], 10);
      if (!Number.isNaN(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }

  let nextNum = maxNum + 1;
  let candidate = `SUB-${year}-${String(nextNum).padStart(4, '0')}`;
  while (existingIds.has(candidate)) {
    nextNum += 1;
    candidate = `SUB-${year}-${String(nextNum).padStart(4, '0')}`;
  }
  return candidate;
}
