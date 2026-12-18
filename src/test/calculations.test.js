import { describe, expect, it } from 'vitest';
import { SEED_ASSIGNMENTS, SEED_USERS } from '../data/seedData';
import {
  calculateAdminAggregateMetrics,
  calculateAssignmentCompletion,
  calculateStudentProgress,
  getAssignedStudents,
  getAssignmentsCreatedByAdmin,
  getAssignmentsForStudent,
  isAssignmentOverdueForAdmin,
  isAssignmentOverdueForStudent,
} from '../utils/calculations';

describe('calculations and selectors', () => {
  it('filters assignments strictly for the target student', () => {
    const s4Assignments = getAssignmentsForStudent(
      SEED_ASSIGNMENTS,
      'user_student_4'
    );
    expect(s4Assignments.map((a) => a.id)).toEqual([
      'assignment_1',
      'assignment_3',
      'assignment_4',
      'assignment_5',
    ]);
  });

  it('filters assignments strictly by the creating admin', () => {
    const admin1 = getAssignmentsCreatedByAdmin(SEED_ASSIGNMENTS, 'user_admin_1');
    const admin2 = getAssignmentsCreatedByAdmin(SEED_ASSIGNMENTS, 'user_admin_2');
    expect(admin1.map((a) => a.id)).toEqual([
      'assignment_1',
      'assignment_2',
      'assignment_3',
    ]);
    expect(admin2.map((a) => a.id)).toEqual(['assignment_4', 'assignment_5']);
  });

  it('resolves only assigned students and excludes unassigned students and admins', () => {
    const assigned = getAssignedStudents(SEED_ASSIGNMENTS[2], SEED_USERS);
    expect(assigned.map((u) => u.id)).toEqual([
      'user_student_1',
      'user_student_4',
    ]);
  });

  it('computes student progress accurately and avoids division by zero', () => {
    const progress = calculateStudentProgress(SEED_ASSIGNMENTS, 'user_student_1');
    expect(progress).toEqual({
      totalAssigned: 4,
      submittedCount: 3,
      notSubmittedCount: 1,
      progress: 75,
    });

    const emptyProgress = calculateStudentProgress([], 'user_student_1');
    expect(emptyProgress).toEqual({
      totalAssigned: 0,
      submittedCount: 0,
      notSubmittedCount: 0,
      progress: 0,
    });
  });

  it('computes single assignment completion accurately', () => {
    const completion = calculateAssignmentCompletion(SEED_ASSIGNMENTS[0]);
    expect(completion).toEqual({
      totalAssignedStudents: 5,
      submittedStudents: 3,
      notSubmittedStudents: 2,
      completion: 60,
    });
  });

  it('computes weighted admin aggregate completion across student-assignment pairs', () => {
    const admin1Metrics = calculateAdminAggregateMetrics(
      SEED_ASSIGNMENTS,
      'user_admin_1'
    );
    // assignment_1: 3/5, assignment_2: 1/3, assignment_3: 2/2 -> 6 / 10 = 60%
    expect(admin1Metrics).toEqual({
      totalAssignments: 3,
      totalAssignedSlots: 10,
      totalSubmissionsReceived: 6,
      overallCompletionRate: 60,
    });
  });

  it('marks overdue only when dueDate is before reference date and not submitted', () => {
    const refDate = new Date(2026, 11, 17); // 2026-12-17
    // assignment_2 due 2026-12-14: student_3 submitted, student_2 not_submitted
    expect(
      isAssignmentOverdueForStudent(
        SEED_ASSIGNMENTS[1],
        'user_student_3',
        refDate
      )
    ).toBe(false);
    expect(
      isAssignmentOverdueForStudent(
        SEED_ASSIGNMENTS[1],
        'user_student_2',
        refDate
      )
    ).toBe(true);
    expect(isAssignmentOverdueForAdmin(SEED_ASSIGNMENTS[1], refDate)).toBe(true);
    // assignment_3 due 2026-12-28
    expect(isAssignmentOverdueForAdmin(SEED_ASSIGNMENTS[2], refDate)).toBe(false);
  });
});
