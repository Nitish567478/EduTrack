import { beforeEach, describe, expect, it } from 'vitest';
import {
  loadAppData,
  resetDemoStorage,
  saveAssignments,
  STORAGE_KEYS,
} from '../services/storageService';

describe('storageService', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('initializes seed data when localStorage is empty', () => {
    const data = loadAppData();
    expect(data.users).toHaveLength(7);
    expect(data.assignments).toHaveLength(5);
    expect(data.activeUserId).toBeNull();
    expect(data.storageError).toBeNull();
  });

  it('recovers gracefully from malformed JSON in localStorage', () => {
    window.localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, '{invalid json');
    const data = loadAppData();
    expect(data.assignments).toHaveLength(5);
    expect(data.storageError).toBeTruthy();
  });

  it('clears invalid active user ID safely', () => {
    window.localStorage.setItem(STORAGE_KEYS.ACTIVE_USER, 'non_existent_user');
    const data = loadAppData();
    expect(data.activeUserId).toBeNull();
    expect(window.localStorage.getItem(STORAGE_KEYS.ACTIVE_USER)).toBeNull();
  });

  it('preserves saved assignments and resets on explicit resetDemoStorage', () => {
    loadAppData();
    saveAssignments([]);
    expect(loadAppData().assignments).toHaveLength(0);

    const reset = resetDemoStorage();
    expect(reset.assignments).toHaveLength(5);
    expect(loadAppData().assignments).toHaveLength(5);
  });

  it('safely migrates legacy generic user names and emails while preserving assignments', () => {
    window.localStorage.setItem(
      STORAGE_KEYS.USERS,
      JSON.stringify([
        {
          id: 'user_admin_1',
          name: 'Admin One',
          email: 'admin1@joineazy.demo',
          role: 'admin',
        },
        {
          id: 'user_student_1',
          name: 'Student One',
          email: 'student1@joineazy.demo',
          role: 'student',
        },
      ])
    );
    window.localStorage.setItem(
      STORAGE_KEYS.ASSIGNMENTS,
      JSON.stringify([
        {
          id: 'custom_assignment_99',
          title: 'Custom Preserved Assignment',
          description: 'Must survive migration without data loss.',
          dueDate: '2026-12-30',
          driveUrl: 'https://drive.google.com/drive/folders/custom',
          createdBy: 'user_admin_1',
          assignedStudentIds: ['user_student_1'],
          submissions: {
            user_student_1: {
              status: 'submitted',
              submittedAt: '2026-12-16T10:00:00.000Z',
              studentProfile: {
                id: 'user_student_1',
                name: 'Student One',
                email: 'student1@joineazy.demo',
                role: 'student',
              },
            },
          },
        },
      ])
    );

    const data = loadAppData();
    expect(data.users.find((u) => u.id === 'user_admin_1')).toMatchObject({
      name: 'Sandeep Kumar',
      email: 'sandeep.kumar@joineazy.edu',
    });
    expect(data.users.find((u) => u.id === 'user_student_1')).toMatchObject({
      name: 'Aarav Sharma',
      email: 'aarav.sharma@joineazy.edu',
    });
    expect(data.assignments).toHaveLength(1);
    expect(data.assignments[0].title).toBe('Custom Preserved Assignment');
    expect(
      data.assignments[0].submissions.user_student_1.studentProfile
    ).toMatchObject({
      name: 'Aarav Sharma',
      email: 'aarav.sharma@joineazy.edu',
    });
  });
});
