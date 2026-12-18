import { isPastDueDate } from './dateUtils';

/**
 * Returns only assignments assigned to the given student ID.
 */
export function getAssignmentsForStudent(assignments, studentId) {
  if (!Array.isArray(assignments) || !studentId) return [];
  return assignments.filter(
    (assignment) =>
      Array.isArray(assignment.assignedStudentIds) &&
      assignment.assignedStudentIds.includes(studentId)
  );
}

/**
 * Returns only assignments created by the given admin ID.
 */
export function getAssignmentsCreatedByAdmin(assignments, adminId) {
  if (!Array.isArray(assignments) || !adminId) return [];
  return assignments.filter((assignment) => assignment.createdBy === adminId);
}

/**
 * Resolves the Student user objects assigned to a given assignment.
 */
export function getAssignedStudents(assignment, users) {
  if (!assignment || !Array.isArray(assignment.assignedStudentIds) || !Array.isArray(users)) {
    return [];
  }
  const assignedSet = new Set(assignment.assignedStudentIds);
  return users.filter(
    (user) => user.role === 'student' && assignedSet.has(user.id)
  );
}

/**
 * Returns the student's submission record for a single assignment.
 */
export function getStudentSubmissionRecord(assignment, studentId) {
  const record = assignment?.submissions?.[studentId];
  if (record && (record.status === 'submitted' || record.status === 'not_submitted')) {
    return record;
  }
  return { status: 'not_submitted', submittedAt: null };
}

/**
 * Returns the student's submission status ('submitted' | 'not_submitted').
 */
export function getStudentSubmissionStatus(assignment, studentId) {
  return getStudentSubmissionRecord(assignment, studentId).status;
}

/**
 * Returns the instructor review status ('reviewed' | 'pending_review') for a submission.
 */
export function getSubmissionReviewStatus(record) {
  return record?.reviewStatus === 'reviewed' ? 'reviewed' : 'pending_review';
}

/**
 * Checks if an assignment is overdue for a specific student.
 * Submitted assignments are never marked overdue.
 */
export function isAssignmentOverdueForStudent(assignment, studentId, referenceDate = new Date()) {
  if (!assignment) return false;
  const status = getStudentSubmissionStatus(assignment, studentId);
  if (status === 'submitted') return false;
  return isPastDueDate(assignment.dueDate, referenceDate);
}

/**
 * Calculates student summary progress across all assignments assigned to that student.
 */
export function calculateStudentProgress(assignments, studentId) {
  const studentAssignments = getAssignmentsForStudent(assignments, studentId);
  const totalAssigned = studentAssignments.length;
  const submittedCount = studentAssignments.filter(
    (assignment) => getStudentSubmissionStatus(assignment, studentId) === 'submitted'
  ).length;
  const notSubmittedCount = totalAssigned - submittedCount;
  const progress = totalAssigned === 0 ? 0 : Math.round((submittedCount / totalAssigned) * 100);

  return {
    totalAssigned,
    submittedCount,
    notSubmittedCount,
    progress,
  };
}

/**
 * Calculates completion metrics for a single assignment across its assigned students.
 */
export function calculateAssignmentCompletion(assignment) {
  const assignedIds = Array.isArray(assignment?.assignedStudentIds)
    ? assignment.assignedStudentIds
    : [];
  const totalAssignedStudents = assignedIds.length;
  const submittedStudents = assignedIds.filter(
    (studentId) => getStudentSubmissionStatus(assignment, studentId) === 'submitted'
  ).length;
  const notSubmittedStudents = totalAssignedStudents - submittedStudents;
  const completion =
    totalAssignedStudents === 0
      ? 0
      : Math.round((submittedStudents / totalAssignedStudents) * 100);

  return {
    totalAssignedStudents,
    submittedStudents,
    notSubmittedStudents,
    completion,
  };
}

/**
 * Checks if an assignment is overdue from the Admin perspective
 * (past due date and at least one assigned student has not submitted).
 */
export function isAssignmentOverdueForAdmin(assignment, referenceDate = new Date()) {
  if (!assignment) return false;
  const { totalAssignedStudents, notSubmittedStudents } =
    calculateAssignmentCompletion(assignment);
  if (totalAssignedStudents === 0 || notSubmittedStudents === 0) return false;
  return isPastDueDate(assignment.dueDate, referenceDate);
}

/**
 * Calculates aggregate Admin completion across all assignment-student pairs
 * created by that Admin (weighted by audience size, not averaged across assignments).
 */
export function calculateAdminAggregateMetrics(assignments, adminId) {
  const adminAssignments = getAssignmentsCreatedByAdmin(assignments, adminId);
  let totalAssignedSlots = 0;
  let totalSubmissionsReceived = 0;

  for (const assignment of adminAssignments) {
    const stats = calculateAssignmentCompletion(assignment);
    totalAssignedSlots += stats.totalAssignedStudents;
    totalSubmissionsReceived += stats.submittedStudents;
  }

  const overallCompletionRate =
    totalAssignedSlots === 0
      ? 0
      : Math.round((totalSubmissionsReceived / totalAssignedSlots) * 100);

  return {
    totalAssignments: adminAssignments.length,
    totalAssignedSlots,
    totalSubmissionsReceived,
    overallCompletionRate,
  };
}
