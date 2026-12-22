import { describe, expect, it } from 'vitest';
import {
  countWords,
  isValidOneDriveUrl,
  validateAssignmentForm,
  validateCourseForm,
  validateGroupForm,
  validateGroupTaskForm,
  validateLoginForm,
  validateRegisterForm,
  validateSubmissionForm,
} from '../utils/validators';

const WORDS_35 =
  'We designed and implemented a modular React dashboard featuring responsive navigation, accessible modal dialogs, persistent storage backed synchronization, comprehensive form validation controls, and end-to-end automated integration test coverage across student and professor workflows cleanly.';

function makeWords(n) {
  return Array.from({ length: n }, (_, i) => `word${i + 1}`).join(' ');
}

describe('validators', () => {
  it('validates login fields cleanly', () => {
    expect(validateLoginForm({ email: '', password: '' })).toEqual({
      email: 'Email address is required.',
      password: 'Password is required.',
    });
    expect(
      validateLoginForm({
        email: 'aarav.sharma@edutrack.edu',
        password: 'Password@123',
      })
    ).toEqual({});
  });

  it('validates registration fields including password match, duplicate email, and role', () => {
    const existingUsers = [{ email: 'aarav.sharma@edutrack.edu' }];
    const errors = validateRegisterForm(
      {
        name: 'A',
        email: 'aarav.sharma@edutrack.edu',
        password: '123',
        confirmPassword: '456',
        role: 'invalid',
      },
      existingUsers
    );
    expect(errors.name).toBeTruthy();
    expect(errors.email).toMatch(/already exists/i);
    expect(errors.password).toMatch(/at least 6/i);
    expect(errors.confirmPassword).toMatch(/do not match/i);
    expect(errors.role).toBeTruthy();

    expect(
      validateRegisterForm(
        {
          name: 'Meera Patel',
          email: 'meera.patel@edutrack.edu',
          password: 'Password@123',
          confirmPassword: 'Password@123',
          role: 'professor',
        },
        existingUsers
      )
    ).toEqual({});
  });

  it('validates assignment creation fields including Drive URL and submissionType', () => {
    const errors = validateAssignmentForm({
      title: '',
      description: '',
      deadline: 'invalid-date',
      oneDriveLink: 'not-a-url',
      submissionType: 'team',
    });
    expect(errors.title).toBeTruthy();
    expect(errors.description).toBeTruthy();
    expect(errors.deadline).toBeTruthy();
    expect(errors.oneDriveLink).toBeTruthy();
    expect(errors.submissionType).toBeTruthy();

    expect(
      isValidOneDriveUrl('https://drive.google.com/drive/folders/abc')
    ).toBe(true);
    expect(
      validateAssignmentForm({
        title: 'Lab 2: REST API',
        description: 'Upload Postman collection and README to Drive.',
        deadline: '2026-12-30T23:59',
        oneDriveLink: 'https://drive.google.com/drive/folders/lab2',
        submissionType: 'group',
      })
    ).toEqual({});
  });

  it('validates course name, semester, max group members (without requiring manual code), and unique group names', () => {
    const courseErrors = validateCourseForm({
      name: '',
      semester: '',
      maxGroupMembers: '0',
    });
    expect(courseErrors.name).toBeTruthy();
    expect(courseErrors.semester).toBeTruthy();
    expect(courseErrors.maxGroupMembers).toMatch(/between 1 and 50/i);

    expect(
      validateCourseForm({
        name: 'Distributed Systems',
        semester: 'Fall 2026',
        maxGroupMembers: '5',
      })
    ).toEqual({});

    const groupErrors = validateGroupForm({ name: 'Team Alpha' }, [
      { id: 'g1', name: 'team alpha' },
    ]);
    expect(groupErrors.name).toMatch(/already exists/i);
    expect(
      validateGroupForm(
        { name: 'Team Alpha' },
        [{ id: 'g1', name: 'team alpha' }],
        'g1'
      )
    ).toEqual({});

    expect(
      validateGroupTaskForm({
        title: '',
        description: '',
        assignedTo: '',
        deadline: 'bad',
      })
    ).toEqual({
      title: 'Task title is required.',
      description: 'Task description is required.',
      assignedTo: 'Please assign this task to a group member.',
      deadline: 'Please provide a valid task deadline.',
    });
  });

  it('validates submission word counts (30-500 individual, 30-1000 group) and required GitHub + Google Drive links', () => {
    expect(countWords(WORDS_35)).toBe(34);

    const underMin = validateSubmissionForm(
      {
        projectDescription: 'Too short description only five words.',
        githubUrl: '',
        driveUrl: '',
        liveUrl: 'bad-url',
      },
      'individual'
    );
    expect(underMin.projectDescription).toMatch(/at least 30 words/i);
    expect(underMin.githubUrl).toMatch(/required/i);
    expect(underMin.driveUrl).toMatch(/required/i);
    expect(underMin.liveUrl).toMatch(/valid deployed project url/i);

    // > 500 words rejected for Individual
    const overIndividual = validateSubmissionForm(
      {
        projectDescription: makeWords(505),
        githubUrl: 'https://github.com/student/repo',
        driveUrl: 'https://drive.google.com/drive/folders/xyz',
        liveUrl: '',
      },
      'individual'
    );
    expect(overIndividual.projectDescription).toMatch(/cannot exceed 500 words/i);

    // 600 words allowed for Group (max 1000), > 1000 rejected
    expect(
      validateSubmissionForm(
        {
          projectDescription: makeWords(600),
          githubUrl: 'https://github.com/student/group-repo',
          driveUrl: 'https://drive.google.com/drive/folders/group-xyz',
          liveUrl: '',
          notes: '',
        },
        'group'
      )
    ).toEqual({});

    const overGroup = validateSubmissionForm(
      {
        projectDescription: makeWords(1005),
        githubUrl: 'https://github.com/student/group-repo',
        driveUrl: 'https://drive.google.com/drive/folders/group-xyz',
      },
      'group'
    );
    expect(overGroup.projectDescription).toMatch(/cannot exceed 1000 words/i);

    // Individual passes with empty optional Live URL & Notes
    expect(
      validateSubmissionForm(
        {
          projectDescription: WORDS_35,
          githubUrl: 'https://github.com/student/project',
          driveUrl: 'https://drive.google.com/drive/folders/docs',
          liveUrl: '',
          notes: '',
        },
        'individual'
      )
    ).toEqual({});
  });
});
