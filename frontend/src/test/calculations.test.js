import { describe, expect, it } from 'vitest';
import {
  SEED_ASSIGNMENTS,
  SEED_COURSES,
  SEED_GROUPS,
  SEED_GROUP_ACKS,
  SEED_GROUP_SUBMISSIONS,
  SEED_INDIVIDUAL_ACKS,
  SEED_INDIVIDUAL_SUBMISSIONS,
  SEED_USERS,
} from '../data/seedData';
import {
  calculateAssignmentTracking,
  calculateGroupProjectProgress,
  calculateMemberContribution,
  calculateStudentCourseProgress,
  getAssignmentsForCourse,
  getCoursesForProfessor,
  getCoursesForStudent,
  getGroupsForCourse,
  getPublishedAssignmentsForCourse,
  getStudentGroupInCourse,
  isAssignmentAcknowledgedForStudent,
  isAssignmentOverdueForStudent,
} from '../utils/calculations';

describe('calculations', () => {
  it('filters courses and hides draft assignments from student published queries', () => {
    const prof1Courses = getCoursesForProfessor(SEED_COURSES, 'user_prof_1');
    expect(prof1Courses.map((c) => c.id)).toEqual(['course_1', 'course_2']);

    const student5Courses = getCoursesForStudent(SEED_COURSES, 'user_student_5');
    expect(student5Courses.map((c) => c.id)).toEqual(['course_1', 'course_3']);

    const mixedAssignments = [
      ...SEED_ASSIGNMENTS,
      { id: 'draft_1', courseId: 'course_1', status: 'draft' },
    ];
    expect(
      getPublishedAssignmentsForCourse(mixedAssignments, 'course_1').some(
        (a) => a.id === 'draft_1'
      )
    ).toBe(false);
    expect(
      getAssignmentsForCourse(mixedAssignments, 'course_1').some(
        (a) => a.id === 'draft_1'
      )
    ).toBe(true);
  });

  it('scopes groups strictly to each course', () => {
    const cs301Groups = getGroupsForCourse(SEED_GROUPS, 'course_1');
    expect(cs301Groups).toHaveLength(2);
    expect(getStudentGroupInCourse(SEED_GROUPS, 'course_1', 'user_student_1')?.id).toBe(
      'group_1'
    );
    expect(getStudentGroupInCourse(SEED_GROUPS, 'course_1', 'user_student_5')).toBeNull();
  });

  it('evaluates individual vs group acknowledgement correctly', () => {
    const a1 = SEED_ASSIGNMENTS.find((a) => a.id === 'assignment_1'); // individual
    const a2 = SEED_ASSIGNMENTS.find((a) => a.id === 'assignment_2'); // group

    expect(
      isAssignmentAcknowledgedForStudent(
        a1,
        'user_student_1',
        SEED_GROUPS,
        SEED_INDIVIDUAL_ACKS,
        SEED_GROUP_ACKS
      )
    ).toBe(true);

    // Priya (user_student_2) is in group_1 which hasn't acked assignment_2
    expect(
      isAssignmentAcknowledgedForStudent(
        a2,
        'user_student_2',
        SEED_GROUPS,
        SEED_INDIVIDUAL_ACKS,
        SEED_GROUP_ACKS
      )
    ).toBe(false);

    // Ananya (user_student_4) is in group_2 which HAS acked assignment_2
    expect(
      isAssignmentAcknowledgedForStudent(
        a2,
        'user_student_4',
        SEED_GROUPS,
        SEED_INDIVIDUAL_ACKS,
        SEED_GROUP_ACKS
      )
    ).toBe(true);
  });

  it('marks unacknowledged past-deadline assignments as overdue, never acknowledged ones', () => {
    const pastAssignment = SEED_ASSIGNMENTS.find((a) => a.id === 'assignment_3'); // deadline 2026-12-18T17:00
    const refDate = new Date('2026-12-21T10:00:00');

    // user_student_1 acknowledged assignment_3 -> NOT overdue
    expect(
      isAssignmentOverdueForStudent(
        pastAssignment,
        'user_student_1',
        SEED_GROUPS,
        SEED_INDIVIDUAL_ACKS,
        SEED_GROUP_ACKS,
        refDate
      )
    ).toBe(false);

    // user_student_2 has NOT acknowledged assignment_3 -> overdue
    expect(
      isAssignmentOverdueForStudent(
        pastAssignment,
        'user_student_2',
        SEED_GROUPS,
        SEED_INDIVIDUAL_ACKS,
        SEED_GROUP_ACKS,
        refDate
      )
    ).toBe(true);
  });

  it('computes student course progress percentage accurately', () => {
    const cs301Assignments = getAssignmentsForCourse(SEED_ASSIGNMENTS, 'course_1');
    // user_student_1 acknowledged assignment_1 & assignment_3 (2 of 3 = 67%)
    const progress = calculateStudentCourseProgress(
      cs301Assignments,
      'user_student_1',
      SEED_GROUPS,
      SEED_INDIVIDUAL_ACKS,
      SEED_GROUP_ACKS
    );
    expect(progress).toEqual({
      total: 3,
      completed: 2,
      pending: 1,
      percentage: 67,
    });
  });

  it('tracks individual students vs course groups accurately for professors', () => {
    const cs301 = SEED_COURSES.find((c) => c.id === 'course_1');
    const indAssignment = SEED_ASSIGNMENTS.find((a) => a.id === 'assignment_1');
    const grpAssignment = SEED_ASSIGNMENTS.find((a) => a.id === 'assignment_2');

    const indTracking = calculateAssignmentTracking({
      assignment: indAssignment,
      course: cs301,
      users: SEED_USERS,
      groups: SEED_GROUPS,
      individualAcks: SEED_INDIVIDUAL_ACKS,
      groupAcks: SEED_GROUP_ACKS,
      individualSubmissions: SEED_INDIVIDUAL_SUBMISSIONS,
      groupSubmissions: SEED_GROUP_SUBMISSIONS,
    });
    expect(indTracking.unitLabel).toBe('students');
    expect(indTracking.expectedCount).toBe(5);
    expect(indTracking.submittedCount).toBe(2);
    expect(indTracking.pendingCount).toBe(3);
    expect(indTracking.percentage).toBe(40);
    expect(
      indTracking.rows.find((r) => r.id === 'user_student_1')?.submission
        ?.submissionId
    ).toBe('SUB-2026-0001');

    // Group tracking counts groups (2 groups in CS301), not individual students
    const grpTracking = calculateAssignmentTracking({
      assignment: grpAssignment,
      course: cs301,
      users: SEED_USERS,
      groups: SEED_GROUPS,
      individualAcks: SEED_INDIVIDUAL_ACKS,
      groupAcks: SEED_GROUP_ACKS,
      individualSubmissions: SEED_INDIVIDUAL_SUBMISSIONS,
      groupSubmissions: SEED_GROUP_SUBMISSIONS,
    });
    expect(grpTracking.unitLabel).toBe('groups');
    expect(grpTracking.expectedCount).toBe(2);
    expect(grpTracking.submittedCount).toBe(1);
    expect(grpTracking.pendingCount).toBe(1);
    expect(grpTracking.percentage).toBe(50);
    expect(grpTracking.rows.find((r) => r.id === 'group_2')?.submission?.submissionId).toBe(
      'SUB-2026-0006'
    );
  });

  it('computes individual member contributions and overall project progress automatically from task statuses', () => {
    const sampleTasks = [
      { id: 't1', assignedTo: 'u1', status: 'completed' },
      { id: 't2', assignedTo: 'u1', status: 'in_progress' },
      { id: 't3', assignedTo: 'u2', status: 'completed' },
      { id: 't4', assignedTo: 'u2', status: 'completed' },
      { id: 't5', assignedTo: 'u3', status: 'pending' },
    ];

    expect(calculateMemberContribution(sampleTasks, 'u1')).toEqual({
      assignedCount: 2,
      completedCount: 1,
      inProgressCount: 1,
      pendingCount: 0,
      percentage: 50,
    });
    expect(calculateMemberContribution(sampleTasks, 'u2')).toEqual({
      assignedCount: 2,
      completedCount: 2,
      inProgressCount: 0,
      pendingCount: 0,
      percentage: 100,
    });
    expect(calculateGroupProjectProgress(sampleTasks)).toEqual({
      total: 5,
      completed: 3,
      inProgress: 1,
      pending: 1,
      percentage: 60,
    });
  });
});
