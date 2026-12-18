import { describe, expect, it } from 'vitest';
import {
  isValidHttpUrl,
  validateAssignmentForm,
  validateSubmissionForm,
} from '../utils/validators';

describe('validators', () => {
  const validStudents = ['user_student_1', 'user_student_2'];

  it('accepts valid http and https URLs and rejects invalid ones', () => {
    expect(isValidHttpUrl('https://drive.google.com/folder/123')).toBe(true);
    expect(isValidHttpUrl('http://example.com/submit')).toBe(true);
    expect(isValidHttpUrl('ftp://example.com/file')).toBe(false);
    expect(isValidHttpUrl('not-a-url')).toBe(false);
    expect(isValidHttpUrl('')).toBe(false);
  });

  it('validates required fields and selected student audience', () => {
    const errors = validateAssignmentForm(
      {
        title: '   ',
        description: '',
        dueDate: '',
        driveUrl: 'invalid-url',
        audienceType: 'selected',
        selectedStudentIds: ['user_admin_1'],
      },
      validStudents
    );

    expect(errors.title).toBeDefined();
    expect(errors.description).toBeDefined();
    expect(errors.dueDate).toBeDefined();
    expect(errors.driveUrl).toBeDefined();
    expect(errors.selectedStudentIds).toBeDefined();
  });

  it('passes valid assignment form input', () => {
    const errors = validateAssignmentForm(
      {
        title: 'React Hooks Lab',
        description: 'Build a custom hook and tests.',
        dueDate: '2026-12-30',
        driveUrl: 'https://drive.google.com/demo',
        audienceType: 'all',
        selectedStudentIds: [],
      },
      validStudents
    );

    expect(errors).toEqual({});
  });

  it('validates student submission form with optional Live URL and 30-500 char description', () => {
    const invalidErrors = validateSubmissionForm({
      githubUrl: 'not-a-url',
      liveUrl: 'not-valid-when-provided',
      driveUrl: 'ftp://drive.google.com/bad',
      description: '   Too short description   ',
    });

    expect(invalidErrors.githubUrl).toBeDefined();
    expect(invalidErrors.liveUrl).toBeDefined();
    expect(invalidErrors.driveUrl).toBeDefined();
    expect(invalidErrors.description).toMatch(/at least 30 characters/i);

    const overMaxErrors = validateSubmissionForm({
      githubUrl: 'https://github.com/student2/landing-page',
      liveUrl: '',
      driveUrl: 'https://drive.google.com/file/d/abc123/view',
      description: 'a'.repeat(501),
    });
    expect(overMaxErrors.description).toMatch(/500 characters or fewer/i);

    // Empty Live Project URL should pass cleanly
    const validErrors = validateSubmissionForm({
      githubUrl: 'https://github.com/student2/landing-page',
      liveUrl: '',
      driveUrl: 'https://drive.google.com/file/d/abc123/view',
      description:
        'Completed the responsive landing page and documented all breakpoints.',
    });

    expect(validErrors).toEqual({});
  });
});
