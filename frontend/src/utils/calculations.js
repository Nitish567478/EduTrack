import { isDeadlinePassed } from './dateUtils';

export function getCoursesForProfessor(courses, professorId) {
  if (!Array.isArray(courses) || !professorId) return [];
  return courses.filter((course) => course.professorId === professorId);
}

export function getCoursesForStudent(courses, studentId) {
  if (!Array.isArray(courses) || !studentId) return [];
  return courses.filter(
    (course) =>
      Array.isArray(course.studentIds) && course.studentIds.includes(studentId)
  );
}

export function getAssignmentsForCourse(assignments, courseId) {
  if (!Array.isArray(assignments) || !courseId) return [];
  return assignments.filter((assignment) => assignment.courseId === courseId);
}

export function getPublishedAssignmentsForCourse(assignments, courseId) {
  if (!Array.isArray(assignments) || !courseId) return [];
  return assignments.filter(
    (assignment) =>
      assignment.courseId === courseId && assignment.status !== 'draft'
  );
}

export function getGroupsForCourse(groups, courseId) {
  if (!Array.isArray(groups) || !courseId) return [];
  return groups.filter((group) => group.courseId === courseId);
}

/**
 * Computes individual task metrics for a single group member using
 * Completed Tasks / Total Assigned Tasks * 100.
 */
export function calculateMemberContribution(tasks = [], memberId) {
  const memberTasks = (Array.isArray(tasks) ? tasks : []).filter(
    (task) => task.assignedTo === memberId
  );
  const assignedCount = memberTasks.length;
  const completedCount = memberTasks.filter(
    (task) => task.status === 'completed'
  ).length;
  const inProgressCount = memberTasks.filter(
    (task) => task.status === 'in_progress'
  ).length;
  const pendingCount = memberTasks.filter(
    (task) => task.status === 'pending'
  ).length;
  const percentage =
    assignedCount === 0
      ? 0
      : Math.round((completedCount / assignedCount) * 100);

  return {
    assignedCount,
    completedCount,
    inProgressCount,
    pendingCount,
    percentage,
  };
}

/**
 * Computes overall project progress across all tasks in a group.
 */
export function calculateGroupProjectProgress(tasks = []) {
  const validTasks = Array.isArray(tasks) ? tasks : [];
  const total = validTasks.length;
  const completed = validTasks.filter(
    (task) => task.status === 'completed'
  ).length;
  const inProgress = validTasks.filter(
    (task) => task.status === 'in_progress'
  ).length;
  const pending = validTasks.filter((task) => task.status === 'pending').length;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    total,
    completed,
    inProgress,
    pending,
    percentage,
  };
}

export function getStudentGroupInCourse(groups, courseId, studentId) {
  if (!Array.isArray(groups) || !courseId || !studentId) return null;
  return (
    groups.find(
      (group) =>
        group.courseId === courseId &&
        Array.isArray(group.memberIds) &&
        group.memberIds.includes(studentId)
    ) || null
  );
}

export function getIndividualAck(individualAcks, assignmentId, studentId) {
  if (!Array.isArray(individualAcks)) return null;
  return (
    individualAcks.find(
      (ack) => ack.assignmentId === assignmentId && ack.studentId === studentId
    ) || null
  );
}

export function getGroupAck(groupAcks, assignmentId, groupId) {
  if (!Array.isArray(groupAcks) || !groupId) return null;
  return (
    groupAcks.find(
      (ack) => ack.assignmentId === assignmentId && ack.groupId === groupId
    ) || null
  );
}

export function getIndividualSubmission(
  individualSubmissions,
  assignmentId,
  studentId
) {
  if (!Array.isArray(individualSubmissions)) return null;
  return (
    individualSubmissions.find(
      (sub) => sub.assignmentId === assignmentId && sub.studentId === studentId
    ) || null
  );
}

export function getGroupSubmission(groupSubmissions, assignmentId, groupId) {
  if (!Array.isArray(groupSubmissions) || !groupId) return null;
  return (
    groupSubmissions.find(
      (sub) => sub.assignmentId === assignmentId && sub.groupId === groupId
    ) || null
  );
}

/**
 * Checks whether a student has completed (submitted or acknowledged) a given assignment
 * (either individually or via their course group).
 */
export function isAssignmentAcknowledgedForStudent(
  assignment,
  studentId,
  groups,
  individualAcks,
  groupAcks,
  individualSubmissions = [],
  groupSubmissions = []
) {
  if (!assignment || !studentId) return false;
  if (assignment.submissionType === 'individual') {
    return Boolean(
      getIndividualSubmission(individualSubmissions, assignment.id, studentId) ||
        getIndividualAck(individualAcks, assignment.id, studentId)
    );
  }
  const group = getStudentGroupInCourse(groups, assignment.courseId, studentId);
  if (!group) return false;
  return Boolean(
    getGroupSubmission(groupSubmissions, assignment.id, group.id) ||
      getGroupAck(groupAcks, assignment.id, group.id)
  );
}

export function isAssignmentOverdueForStudent(
  assignment,
  studentId,
  groups,
  individualAcks,
  groupAcks,
  referenceDate = new Date(),
  individualSubmissions = [],
  groupSubmissions = []
) {
  if (!assignment) return false;
  const acknowledged = isAssignmentAcknowledgedForStudent(
    assignment,
    studentId,
    groups,
    individualAcks,
    groupAcks,
    individualSubmissions,
    groupSubmissions
  );
  if (acknowledged) return false;
  return isDeadlinePassed(assignment.deadline, referenceDate);
}

/**
 * Computes Student progress across a course's assignments.
 */
export function calculateStudentCourseProgress(
  courseAssignments,
  studentId,
  groups,
  individualAcks,
  groupAcks,
  individualSubmissions = [],
  groupSubmissions = []
) {
  const total = courseAssignments.length;
  const completed = courseAssignments.filter((assignment) =>
    isAssignmentAcknowledgedForStudent(
      assignment,
      studentId,
      groups,
      individualAcks,
      groupAcks,
      individualSubmissions,
      groupSubmissions
    )
  ).length;
  const pending = total - completed;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  return { total, completed, pending, percentage };
}

/**
 * Computes Professor submission tracking for a single assignment using the
 * correct unit: individual enrolled students OR course groups, including full
 * submission payloads for inspection.
 */
export function calculateAssignmentTracking({
  assignment,
  course,
  users,
  groups,
  individualAcks,
  groupAcks,
  individualSubmissions = [],
  groupSubmissions = [],
}) {
  if (!assignment || !course) {
    return {
      unitLabel: 'students',
      expectedCount: 0,
      submittedCount: 0,
      pendingCount: 0,
      percentage: 0,
      rows: [],
    };
  }

  const userById = new Map(users.map((u) => [u.id, u]));

  if (assignment.submissionType === 'group') {
    const courseGroups = getGroupsForCourse(groups, course.id);
    const rows = courseGroups.map((group) => {
      const submission = getGroupSubmission(
        groupSubmissions,
        assignment.id,
        group.id
      );
      const ack = getGroupAck(groupAcks, assignment.id, group.id);
      const leader = userById.get(group.leaderId) || null;
      const members = group.memberIds
        .map((id) => userById.get(id))
        .filter(Boolean);
      const ackUserId = submission?.leaderId || ack?.acknowledgedBy;
      const ackByUser = ackUserId ? userById.get(ackUserId) : null;
      const isSubmitted = Boolean(submission || ack);

      return {
        id: group.id,
        name: group.name,
        leader,
        members,
        status: isSubmitted ? 'submitted' : 'pending',
        acknowledgedAt: submission?.submittedAt || ack?.acknowledgedAt || null,
        acknowledgedByName:
          submission?.leaderName ||
          ackByUser?.name ||
          leader?.name ||
          'Leader',
        submissionId: submission?.submissionId || null,
        submission,
      };
    });

    const expectedCount = rows.length;
    const submittedCount = rows.filter((r) => r.status === 'submitted').length;
    const pendingCount = expectedCount - submittedCount;
    const percentage =
      expectedCount === 0
        ? 0
        : Math.round((submittedCount / expectedCount) * 100);

    return {
      unitLabel: 'groups',
      expectedCount,
      submittedCount,
      pendingCount,
      percentage,
      rows,
    };
  }

  // Individual assignment: track every enrolled student in the course
  const enrolledStudents = (course.studentIds || [])
    .map((id) => userById.get(id))
    .filter((u) => u && u.role === 'student');

  const rows = enrolledStudents.map((student) => {
    const submission = getIndividualSubmission(
      individualSubmissions,
      assignment.id,
      student.id
    );
    const ack = getIndividualAck(individualAcks, assignment.id, student.id);
    const isSubmitted = Boolean(submission || ack);
    return {
      id: student.id,
      studentId: student.studentId || student.id,
      name: student.name,
      email: student.email,
      status: isSubmitted ? 'submitted' : 'pending',
      acknowledgedAt: submission?.submittedAt || ack?.acknowledgedAt || null,
      submissionId: submission?.submissionId || null,
      submission,
    };
  });

  const expectedCount = rows.length;
  const submittedCount = rows.filter((r) => r.status === 'submitted').length;
  const pendingCount = expectedCount - submittedCount;
  const percentage =
    expectedCount === 0 ? 0 : Math.round((submittedCount / expectedCount) * 100);

  return {
    unitLabel: 'students',
    expectedCount,
    submittedCount,
    pendingCount,
    percentage,
    rows,
  };
}
