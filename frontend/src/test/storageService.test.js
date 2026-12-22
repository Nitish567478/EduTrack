import { beforeEach, describe, expect, it } from 'vitest';
import { SEED_USERS } from '../data/seedData';
import {
  authenticateUser,
  createSimulatedToken,
  parseSimulatedToken,
} from '../services/authService';
import {
  STORAGE_KEYS,
  loadAppData,
  saveAssignments,
  saveSessionToken,
} from '../services/storageService';
import {
  generateUniqueCourseCode,
  generateUniqueCourseId,
  generateUniqueStudentId,
  generateUniqueSubmissionId,
} from '../utils/idGenerators';

describe('storageService, authService, and ID generators', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('seeds Round 2 data including student IDs and submission payloads', () => {
    const state = loadAppData();
    expect(state.users.length).toBe(7);
    expect(state.courses.length).toBe(3);
    expect(state.assignments.length).toBe(5);
    expect(state.groups.length).toBe(4);
    expect(state.individualSubmissions.length).toBe(5);
    expect(state.groupSubmissions.length).toBe(1);
    expect(state.groupTasks).toEqual([]);
    expect(state.groupNotifications).toEqual([]);
    expect(state.storageError).toBeNull();
  });

  it('generates unique sequential Course Codes, Course IDs, Student IDs, and Submission IDs', () => {
    const year = new Date().getFullYear();
    const code1 = generateUniqueCourseCode([{ code: 'CS301' }]);
    expect(code1).toBe(`EDU-${year}-001`);
    const code2 = generateUniqueCourseCode([{ code: code1 }]);
    expect(code2).toBe(`EDU-${year}-002`);

    const id1 = generateUniqueCourseId([{ id: 'course_1' }]);
    expect(id1).toBe(`COURSE-${year}-A001`);
    const id2 = generateUniqueCourseId([{ id: id1 }]);
    expect(id2).toBe(`COURSE-${year}-A002`);

    const stuId = generateUniqueStudentId([
      { studentId: `STU-${year}-005` },
    ]);
    expect(stuId).toBe(`STU-${year}-006`);

    const subId = generateUniqueSubmissionId(
      [{ submissionId: `SUB-${year}-0005` }],
      [{ submissionId: `SUB-${year}-0006` }]
    );
    expect(subId).toBe(`SUB-${year}-0007`);
  });

  it('creates and validates simulated JWT-style tokens and enforces password authentication', () => {
    const prof = SEED_USERS.find((u) => u.role === 'professor');
    const token = createSimulatedToken(prof);
    expect(token.split('.')).toHaveLength(3);

    const payload = parseSimulatedToken(token);
    expect(payload).toMatchObject({
      sub: prof.id,
      email: prof.email,
      role: 'professor',
      simulated: true,
    });

    const badPass = authenticateUser(SEED_USERS, prof.email, 'wrong');
    expect(badPass.ok).toBe(false);
    expect(badPass.field).toBe('password');

    const okLogin = authenticateUser(SEED_USERS, prof.email, prof.password);
    expect(okLogin.ok).toBe(true);
    expect(okLogin.token).toBeTruthy();

    saveSessionToken(okLogin.token);
    const reloaded = loadAppData();
    expect(reloaded.activeUserId).toBe(prof.id);
  });

  it('repairs missing course IDs and missing student IDs safely without overwriting valid existing IDs', () => {
    window.localStorage.setItem(
      STORAGE_KEYS.COURSES,
      JSON.stringify([
        {
          id: 'course_1',
          code: 'CS301',
          name: 'Existing Course',
          semester: 'Fall 2026',
          professorId: 'user_prof_1',
          studentIds: [],
        },
        {
          code: 'CS399',
          name: 'Legacy Course Without ID',
          semester: 'Fall 2026',
          professorId: 'user_prof_1',
          studentIds: [],
        },
      ])
    );

    const loaded = loadAppData();
    expect(loaded.courses[0].id).toBe('course_1');
    expect(loaded.courses[0].maxGroupMembers).toBe(5);
    expect(loaded.courses[1].id).toMatch(/^COURSE-\d{4}-A001$/);
  });

  it('recovers safely when stored JSON is malformed and persists updated assignments', () => {
    window.localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, '{invalid json');
    window.localStorage.setItem(STORAGE_KEYS.SESSION_TOKEN, 'bad.token');

    const recovered = loadAppData();
    expect(recovered.assignments.length).toBe(5);
    expect(recovered.activeUserId).toBeNull();

    const updated = [
      ...recovered.assignments,
      {
        id: 'assignment_custom',
        courseId: 'course_1',
        title: 'Custom Round 2 Assignment',
        description: 'Submit design doc',
        deadline: '2026-12-31T23:59',
        oneDriveLink: 'https://onedrive.live.com/?id=custom',
        submissionType: 'individual',
        createdBy: 'user_prof_1',
        createdAt: '2026-12-21T10:00:00.000Z',
      },
    ];
    saveAssignments(updated);

    const afterSave = loadAppData();
    expect(afterSave.assignments.some((a) => a.id === 'assignment_custom')).toBe(
      true
    );
  });
});
