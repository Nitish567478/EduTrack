import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { SEED_USERS } from '../data/seedData';
import { createSimulatedToken } from '../services/authService';
import { STORAGE_KEYS, saveSessionToken } from '../services/storageService';

const VALID_DESCRIPTION =
  'We designed and implemented a complete modular React interface with responsive breakpoints, accessible modal focus handling, strict client validation, persistent storage synchronization, and reusable layout components tested thoroughly across desktop and mobile viewports.';

function renderApp(initialEntries = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <App />
    </MemoryRouter>
  );
}

describe('EduTrack complete workflows', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('redirects unauthenticated users to /login, validates credentials, and handles logout', () => {
    renderApp(['/professor']);

    expect(
      screen.getByRole('heading', { name: /sign in to edutrack/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    expect(screen.getByText(/email address is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /prof\. sandeep kumar/i })
    );
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(
      screen.getByRole('heading', { name: /professor dashboard/i })
    ).toBeInTheDocument();
    expect(
      window.localStorage.getItem(STORAGE_KEYS.SESSION_TOKEN)
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /logout/i }));
    expect(window.localStorage.getItem(STORAGE_KEYS.SESSION_TOKEN)).toBeNull();
  });

  it('auto-generates Course Code (not typed manually), keeps it unchanged on edit, and preserves input focus while typing Course Name', () => {
    vi.useFakeTimers();
    const prof = SEED_USERS.find((u) => u.id === 'user_prof_1');
    saveSessionToken(createSimulatedToken(prof));

    renderApp(['/professor']);

    fireEvent.click(screen.getByRole('button', { name: /create course/i }));
    act(() => {
      vi.advanceTimersByTime(30);
    });

    const year = new Date().getFullYear();
    const expectedCourseCode = `EDU-${year}-001`;
    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByText(/course code \(auto-generated\)/i)
    ).toBeInTheDocument();
    expect(within(dialog).getByText(expectedCourseCode)).toBeInTheDocument();
    expect(
      within(dialog).queryByLabelText(/^course code/i)
    ).not.toBeInTheDocument();

    const nameInput = screen.getByLabelText(/course name/i);
    nameInput.focus();
    expect(document.activeElement).toBe(nameInput);

    // Type characters continuously — focus must stay on Course Name
    fireEvent.change(nameInput, { target: { value: 'D' } });
    act(() => {
      vi.advanceTimersByTime(30);
    });
    expect(document.activeElement).toBe(nameInput);

    fireEvent.change(nameInput, { target: { value: 'Distributed Systems' } });
    act(() => {
      vi.advanceTimersByTime(30);
    });
    expect(document.activeElement).toBe(nameInput);

    fireEvent.change(screen.getByLabelText(/maximum group members/i), {
      target: { value: '3' },
    });

    fireEvent.click(
      within(dialog).getByRole('button', { name: /create course/i })
    );

    expect(screen.getByText('Distributed Systems')).toBeInTheDocument();
    expect(screen.getByText(expectedCourseCode)).toBeInTheDocument();
    expect(screen.getByText(/0 groups \(max 3\)/i)).toBeInTheDocument();

    // Edit the newly created course — verify Course Code remains unchanged
    const editButtons = screen.getAllByRole('button', { name: /edit/i });
    fireEvent.click(editButtons[0]);
    const editDialog = screen.getByRole('dialog');
    expect(within(editDialog).getByText(expectedCourseCode)).toBeInTheDocument();

    fireEvent.change(within(editDialog).getByLabelText(/course name/i), {
      target: { value: 'Distributed Cloud Systems' },
    });
    fireEvent.click(
      within(editDialog).getByRole('button', { name: /save course changes/i })
    );

    expect(screen.getByText('Distributed Cloud Systems')).toBeInTheDocument();
    expect(screen.getByText(expectedCourseCode)).toBeInTheDocument();
  });

  it('completes Test A: Professor hides Drafts & publishes Assignment; Student uses View Details to inspect all assignment info & Drive link', () => {
    const prof = SEED_USERS.find((u) => u.id === 'user_prof_1');
    saveSessionToken(createSimulatedToken(prof));

    const profRender = renderApp([
      '/professor/courses/course_1/assignments/new',
    ]);

    // 1. Save a Draft assignment — must NOT appear to students
    fireEvent.change(screen.getByLabelText(/assignment title/i), {
      target: { value: 'Secret Unreleased Draft' },
    });
    fireEvent.change(screen.getByLabelText(/instructions \/ description/i), {
      target: { value: 'Internal draft notes before release.' },
    });
    fireEvent.change(screen.getByLabelText(/deadline/i), {
      target: { value: '2026-12-30T18:00' },
    });
    fireEvent.change(screen.getByLabelText(/google drive assignment link/i), {
      target: { value: 'https://drive.google.com/drive/folders/draft-doc' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save as draft/i }));
    expect(screen.getByText('Secret Unreleased Draft')).toBeInTheDocument();
    expect(screen.getByText('Draft')).toBeInTheDocument();

    // 2. Publish a Published assignment
    fireEvent.click(screen.getByRole('link', { name: /create assignment/i }));
    fireEvent.change(screen.getByLabelText(/assignment title/i), {
      target: { value: 'Released Capstone Spec' },
    });
    fireEvent.change(screen.getByLabelText(/instructions \/ description/i), {
      target: {
        value: 'Build and document the released UI workflow module.',
      },
    });
    fireEvent.change(screen.getByLabelText(/deadline/i), {
      target: { value: '2026-12-31T20:00' },
    });
    fireEvent.change(screen.getByLabelText(/google drive assignment link/i), {
      target: { value: 'https://drive.google.com/drive/folders/capstone-spec' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /publish assignment/i })
    );
    expect(screen.getByText('Released Capstone Spec')).toBeInTheDocument();
    profRender.unmount();

    // Log in as enrolled student: Draft hidden, Published visible with View Details
    const rohan = SEED_USERS.find((u) => u.id === 'user_student_5');
    saveSessionToken(createSimulatedToken(rohan));
    renderApp(['/student/courses/course_1/assignments']);

    expect(
      screen.queryByText('Secret Unreleased Draft')
    ).not.toBeInTheDocument();
    expect(screen.getByText('Released Capstone Spec')).toBeInTheDocument();

    const viewDetailsButtons = screen.getAllByRole('button', {
      name: /view details/i,
    });
    fireEvent.click(viewDetailsButtons[viewDetailsButtons.length - 1]);

    const detailsModal = screen.getByRole('dialog');
    expect(
      within(detailsModal).getByRole('heading', {
        name: 'Released Capstone Spec',
      })
    ).toBeInTheDocument();
    expect(
      within(detailsModal).getByText('Prof. Sandeep Kumar')
    ).toBeInTheDocument();
    expect(
      within(detailsModal).getByText('Modern Frontend Architecture (CS301)')
    ).toBeInTheDocument();
    expect(within(detailsModal).getByText('course_1')).toBeInTheDocument();
    const driveLink = within(detailsModal).getByRole('link', {
      name: /https:\/\/drive\.google\.com\/drive\/folders\/capstone-spec/i,
    });
    expect(driveLink).toHaveAttribute('target', '_blank');
    expect(driveLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('completes Test B: Individual Submission validates 30+ words, GitHub & Google Drive links, allows empty optional fields, and displays in Professor tracking', () => {
    const rohan = SEED_USERS.find((u) => u.id === 'user_student_5');
    saveSessionToken(createSimulatedToken(rohan));

    const studentRender = renderApp(['/student/courses/course_1/assignments']);

    const submitButtons = screen.getAllByRole('button', {
      name: /submit assignment/i,
    });
    fireEvent.click(submitButtons[0]); // assignment_3

    const modal = screen.getByRole('dialog');
    expect(within(modal).getByText('Rohan Gupta')).toBeInTheDocument();
    expect(within(modal).getByText('STU-2026-005')).toBeInTheDocument();

    // Try submitting fewer than 30 words and missing required links
    fireEvent.change(within(modal).getByLabelText(/project description/i), {
      target: { value: 'Only five words right here.' },
    });
    expect(within(modal).getByTestId('ind-sub-word-count')).toHaveTextContent(
      /5 \/ 500 words/i
    );
    fireEvent.click(
      within(modal).getByRole('button', { name: /review submission/i })
    );
    expect(
      within(modal).getByText(/at least 30 words/i)
    ).toBeInTheDocument();
    expect(
      within(modal).getByText(/github repository url is required/i)
    ).toBeInTheDocument();
    expect(
      within(modal).getByText(/google drive link is required/i)
    ).toBeInTheDocument();

    // Fill valid 30+ word description + GitHub + Google Drive; leave Live URL & Notes empty
    fireEvent.change(within(modal).getByLabelText(/project description/i), {
      target: { value: VALID_DESCRIPTION },
    });
    fireEvent.change(within(modal).getByLabelText(/github repository url/i), {
      target: { value: 'https://github.com/rohan-gupta/rest-api-lab' },
    });
    fireEvent.change(within(modal).getByLabelText(/google drive link/i), {
      target: { value: 'https://drive.google.com/drive/folders/rohan-api-docs' },
    });
    fireEvent.click(
      within(modal).getByRole('button', { name: /review submission/i })
    );

    expect(
      within(modal).getByRole('heading', { name: /review individual submission/i })
    ).toBeInTheDocument();
    fireEvent.click(
      within(modal).getByRole('button', { name: /confirm and submit/i })
    );

    expect(screen.getAllByText(/SUB-\d{4}-\d{4}/).length).toBeGreaterThanOrEqual(
      1
    );
    studentRender.unmount();

    // Professor inspects Rohan's submission
    const prof = SEED_USERS.find((u) => u.id === 'user_prof_1');
    saveSessionToken(createSimulatedToken(prof));
    renderApp(['/professor/courses/course_1/assignments']);

    const viewTrackingButtons = screen.getAllByRole('button', {
      name: /view tracking/i,
    });
    fireEvent.click(viewTrackingButtons[0]);

    const viewSubmissionButtons = screen.getAllByRole('button', {
      name: /view submission/i,
    });
    fireEvent.click(viewSubmissionButtons[viewSubmissionButtons.length - 1]);

    const detailModal = screen.getByRole('dialog');
    expect(within(detailModal).getByText('Rohan Gupta')).toBeInTheDocument();
    expect(
      within(detailModal).getByRole('link', {
        name: /https:\/\/drive\.google\.com\/drive\/folders\/rohan-api-docs/i,
      })
    ).toBeInTheDocument();
    expect(
      within(detailModal).getByRole('button', { name: /copy submission id/i })
    ).toBeInTheDocument();
  });

  it('completes Test C: Leader-only Group Submission with word-count & link validation and shared member view', () => {
    const priya = SEED_USERS.find((u) => u.id === 'user_student_2');
    saveSessionToken(createSimulatedToken(priya));

    const nonLeaderRender = renderApp(['/student/courses/course_1/assignments']);
    expect(screen.getByText(/only your group leader/i)).toBeInTheDocument();
    nonLeaderRender.unmount();

    // Aarav (Leader of Team Alpha)
    const aarav = SEED_USERS.find((u) => u.id === 'user_student_1');
    saveSessionToken(createSimulatedToken(aarav));
    const leaderRender = renderApp(['/student/courses/course_1/assignments']);

    fireEvent.click(
      screen.getByRole('button', { name: /submit assignment/i })
    );

    const groupModal = screen.getByRole('dialog');
    expect(
      within(groupModal).getByText(/group submission workflow — team alpha/i)
    ).toBeInTheDocument();
    expect(
      within(groupModal).getByText('priya.verma@edutrack.edu')
    ).toBeInTheDocument();

    fireEvent.change(
      within(groupModal).getByLabelText(/project description/i),
      { target: { value: VALID_DESCRIPTION } }
    );
    fireEvent.change(
      within(groupModal).getByLabelText(/github repository url/i),
      { target: { value: 'https://github.com/team-alpha/capstone' } }
    );
    fireEvent.change(within(groupModal).getByLabelText(/google drive link/i), {
      target: { value: 'https://drive.google.com/drive/folders/team-alpha' },
    });
    fireEvent.click(
      within(groupModal).getByRole('button', { name: /review submission/i })
    );
    fireEvent.click(
      within(groupModal).getByRole('button', { name: /confirm and submit/i })
    );

    expect(
      screen.getByText(/submitted by aarav sharma on/i)
    ).toBeInTheDocument();
    leaderRender.unmount();

    saveSessionToken(createSimulatedToken(priya));
    const memberAfterRender = renderApp(['/student/courses/course_1/assignments']);
    expect(
      screen.getByText(/submitted by aarav sharma on/i)
    ).toBeInTheDocument();
    memberAfterRender.unmount();
  });

  it('enforces configurable group member limits per course and shows full error', () => {
    window.localStorage.setItem(
      STORAGE_KEYS.COURSES,
      JSON.stringify([
        {
          id: 'course_limit_1',
          code: 'EDU-2026-099',
          name: 'Capacity Limited Course',
          semester: 'Fall 2026',
          description: '',
          professorId: 'user_prof_1',
          maxGroupMembers: 2,
          studentIds: ['user_student_1', 'user_student_2', 'user_student_5'],
        },
      ])
    );
    window.localStorage.setItem(
      STORAGE_KEYS.GROUPS,
      JSON.stringify([
        {
          id: 'group_cap_1',
          courseId: 'course_limit_1',
          name: 'Full Pair',
          leaderId: 'user_student_1',
          memberIds: ['user_student_1', 'user_student_2'],
          createdAt: '2026-12-20T10:00:00.000Z',
        },
      ])
    );

    const rohan = SEED_USERS.find((u) => u.id === 'user_student_5');
    saveSessionToken(createSimulatedToken(rohan));

    renderApp(['/student/courses/course_limit_1/groups']);

    expect(screen.getByText('Members: 2/2')).toBeInTheDocument();
    expect(screen.getByText('Status: Full')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /join group/i }));

    expect(
      screen.getAllByText(
        'This group is full. The maximum limit is 2 members. Please join another available group.'
      ).length
    ).toBeGreaterThanOrEqual(1);

    const persistedGroups = JSON.parse(
      window.localStorage.getItem(STORAGE_KEYS.GROUPS)
    );
    expect(persistedGroups[0].memberIds).toHaveLength(2);
  });

  it('supports Leader-only Edit & Delete Group with submission restriction and displays course assignments inside Groups', () => {
    // 1. Non-leader member (Priya Verma in Team Alpha) cannot see Edit or Delete Group
    const priya = SEED_USERS.find((u) => u.id === 'user_student_2');
    saveSessionToken(createSimulatedToken(priya));
    const nonLeaderView = renderApp(['/student/courses/course_1/groups']);
    expect(screen.queryByRole('button', { name: /edit group/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /delete group/i })).not.toBeInTheDocument();
    nonLeaderView.unmount();

    // 2. Leader of Code Crafters (Rahul Kumar) has a submitted assignment (SUB-2026-0006) -> Delete is blocked
    const rahul = SEED_USERS.find((u) => u.id === 'user_student_3');
    saveSessionToken(createSimulatedToken(rahul));
    const submittedLeaderView = renderApp(['/student/courses/course_1/groups']);
    fireEvent.click(screen.getByRole('button', { name: /delete group/i }));
    expect(
      screen.getAllByText(/cannot delete this group because it already has a submitted assignment/i).length
    ).toBeGreaterThanOrEqual(1);
    submittedLeaderView.unmount();

    // 3. Rohan Gupta (ungrouped in CS301) creates a fresh group -> sees View Assignments, Edit Group, and Delete Group
    const rohan = SEED_USERS.find((u) => u.id === 'user_student_5');
    saveSessionToken(createSimulatedToken(rohan));
    renderApp(['/student/courses/course_1/groups']);

    fireEvent.change(screen.getByLabelText(/group name/i), {
      target: { value: 'Gamma Builders' },
    });
    fireEvent.click(screen.getByRole('button', { name: /create group/i }));

    // View Assignments section inside group details displays CS301 assignments (and NOT CS304 assignment_4)
    const assignmentsSection = screen.getByLabelText(/group course assignments/i);
    expect(
      within(assignmentsSection).getByText('Team Capstone: Collaborative Course Dashboard')
    ).toBeInTheDocument();
    expect(
      within(assignmentsSection).queryByText('Accessibility Audit Report (WCAG 2.1)')
    ).not.toBeInTheDocument();

    // Open assignment details modal from inside group page
    fireEvent.click(within(assignmentsSection).getAllByRole('button', { name: /view details/i })[0]);
    const detailsDialog = screen.getByRole('dialog');
    expect(within(detailsDialog).getByText('course_1')).toBeInTheDocument();
    fireEvent.click(within(detailsDialog).getByRole('button', { name: /^close$/i }));

    // Edit Group name & description
    fireEvent.click(screen.getByRole('button', { name: /edit group/i }));
    const editDialog = screen.getByRole('dialog');
    fireEvent.change(within(editDialog).getByLabelText(/group name/i), {
      target: { value: 'Gamma Architecture' },
    });
    fireEvent.change(within(editDialog).getByLabelText(/group description/i), {
      target: { value: 'Modular UI systems team.' },
    });
    fireEvent.click(within(editDialog).getByRole('button', { name: /save group changes/i }));

    expect(screen.getByText('Gamma Architecture')).toBeInTheDocument();
    expect(screen.getByText('Modular UI systems team.')).toBeInTheDocument();

    // Delete fresh unsubmitted group cleanly
    fireEvent.click(screen.getByRole('button', { name: /delete group/i }));
    const confirmDialog = screen.getByRole('dialog');
    fireEvent.click(within(confirmDialog).getByRole('button', { name: /delete group/i }));
    expect(screen.queryByText('Gamma Architecture')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create group/i })).toBeInTheDocument();
  });

  it('handles direct joining, leader join notifications without private emails, task assignment, individual contributions, and member capacity', () => {
    // Set up an empty course with maxGroupMembers = 4 and zero initial groups so Rohan, Aarav, Priya, Rahul, and Ananya can exercise the full workflow
    window.localStorage.setItem(
      STORAGE_KEYS.COURSES,
      JSON.stringify([
        {
          id: 'course_team_demo',
          code: 'EDU-2026-501',
          name: 'Collaborative Software Studio',
          semester: 'Fall 2026',
          description: '',
          professorId: 'user_prof_1',
          maxGroupMembers: 4,
          studentIds: [
            'user_student_1',
            'user_student_2',
            'user_student_3',
            'user_student_4',
            'user_student_5',
          ],
        },
      ])
    );
    window.localStorage.setItem(
      STORAGE_KEYS.ASSIGNMENTS,
      JSON.stringify([
        {
          id: 'assign_team_demo',
          courseId: 'course_team_demo',
          title: 'Collaborative Portal Sprint',
          description: 'Build shared portal views.',
          deadline: '2026-12-30T23:59',
          oneDriveLink: 'https://drive.google.com/drive/folders/demo',
          submissionType: 'group',
          status: 'published',
          createdAt: '2026-12-20T10:00:00.000Z',
          updatedAt: '2026-12-20T10:00:00.000Z',
        },
      ])
    );
    window.localStorage.setItem(STORAGE_KEYS.GROUPS, JSON.stringify([]));

    const rohan = SEED_USERS.find((u) => u.id === 'user_student_5');
    const aarav = SEED_USERS.find((u) => u.id === 'user_student_1');
    const priya = SEED_USERS.find((u) => u.id === 'user_student_2');
    const rahul = SEED_USERS.find((u) => u.id === 'user_student_3');
    const ananya = SEED_USERS.find((u) => u.id === 'user_student_4');

    // 1. Rohan creates the group -> automatically Leader (1/4)
    saveSessionToken(createSimulatedToken(rohan));
    const v1 = renderApp(['/student/courses/course_team_demo/groups']);
    fireEvent.change(screen.getByLabelText(/group name/i), {
      target: { value: 'Studio Squad' },
    });
    fireEvent.click(screen.getByRole('button', { name: /create group/i }));
    expect(screen.getByText('Members: 1/4')).toBeInTheDocument();
    v1.unmount();

    // 2. Aarav, Priya, and Rahul join directly (reaching 4/4)
    for (const joiner of [aarav, priya, rahul]) {
      saveSessionToken(createSimulatedToken(joiner));
      const jv = renderApp(['/student/courses/course_team_demo/groups']);
      fireEvent.click(screen.getByRole('button', { name: /join studio squad/i }));
      jv.unmount();
    }

    // 3. 5th student Ananya is blocked by maxGroupMembers = 4
    saveSessionToken(createSimulatedToken(ananya));
    const vFull = renderApp(['/student/courses/course_team_demo/groups']);
    expect(screen.getByText('Members: 4/4')).toBeInTheDocument();
    expect(screen.getByText('Status: Full')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /join group/i }));
    expect(
      screen.getAllByText(
        'This group is full. The maximum limit is 4 members. Please join another available group.'
      ).length
    ).toBeGreaterThanOrEqual(1);
    vFull.unmount();

    // 4. Rohan (Leader) sees notifications for Aarav, Priya, and Rahul AND ZERO member emails
    saveSessionToken(createSimulatedToken(rohan));
    const vLeader = renderApp(['/student/courses/course_team_demo/groups']);
    expect(
      screen.getByText(
        'Aarav Sharma has joined your group for Collaborative Portal Sprint.'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Priya Verma has joined your group for Collaborative Portal Sprint.'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Rahul Kumar has joined your group for Collaborative Portal Sprint.'
      )
    ).toBeInTheDocument();

    // Privacy check: no member email addresses exposed
    expect(screen.queryByText(aarav.email)).not.toBeInTheDocument();
    expect(screen.queryByText(priya.email)).not.toBeInTheDocument();
    expect(screen.queryByText(rahul.email)).not.toBeInTheDocument();

    // 5. Rohan assigns 2 tasks to Aarav and 2 tasks to Priya
    const tasksToCreate = [
      { title: 'Build Navbar', assignee: aarav.id },
      { title: 'Write Unit Tests', assignee: aarav.id },
      { title: 'Design Theme Tokens', assignee: priya.id },
      { title: 'Accessibility Pass', assignee: priya.id },
    ];
    for (const item of tasksToCreate) {
      fireEvent.click(screen.getByRole('button', { name: /assign task/i }));
      const taskModal = screen.getByRole('dialog');
      fireEvent.change(within(taskModal).getByLabelText(/task title/i), {
        target: { value: item.title },
      });
      fireEvent.change(within(taskModal).getByLabelText(/task description/i), {
        target: { value: `Complete ${item.title} deliverable.` },
      });
      fireEvent.change(within(taskModal).getByLabelText(/assign to/i), {
        target: { value: item.assignee },
      });
      fireEvent.change(within(taskModal).getByLabelText(/task deadline/i), {
        target: { value: '2026-12-29T18:00' },
      });
      fireEvent.click(
        within(taskModal).getByRole('button', { name: /create task/i })
      );
    }

    // Leader cannot update Aarav's task status (unauthorized member protection)
    expect(screen.getAllByText(/only aarav sharma can update this task/i)).toHaveLength(2);
    vLeader.unmount();

    // 6. Aarav logs in and completes 1 of his 2 tasks (50%)
    saveSessionToken(createSimulatedToken(aarav));
    const vAarav = renderApp(['/student/courses/course_team_demo/groups']);
    const markBtnsAarav = screen.getAllByRole('button', {
      name: /mark completed/i,
    });
    expect(markBtnsAarav).toHaveLength(2); // Only his own 2 tasks!
    fireEvent.click(markBtnsAarav[0]);
    expect(screen.getByText('Overall Progress: 25%')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();
    vAarav.unmount();

    // 7. Priya logs in and completes both of her 2 tasks (100% individual, 75% overall: 3/4)
    saveSessionToken(createSimulatedToken(priya));
    const vPriya = renderApp(['/student/courses/course_team_demo/groups']);
    fireEvent.click(screen.getAllByRole('button', { name: /mark completed/i })[0]);
    fireEvent.click(screen.getAllByRole('button', { name: /mark completed/i })[0]);
    expect(screen.getByText('Overall Progress: 75%')).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();
  });

  it('allows professors to delete a launched course and removes it cleanly from all views and storage collections', () => {
    // Seed a group task and notification belonging to course_1 alongside seeded assignments, groups, submissions, and acks
    window.localStorage.setItem(
      STORAGE_KEYS.GROUP_TASKS,
      JSON.stringify([
        {
          id: 'task_c1',
          groupId: 'group_1',
          courseId: 'course_1',
          assignmentId: 'assignment_2',
          title: 'CS301 Task',
          description: 'Clean me up on delete',
          assignedTo: 'user_student_1',
          createdBy: 'user_student_1',
          deadline: '2026-12-28T18:00',
          status: 'pending',
        },
      ])
    );
    window.localStorage.setItem(
      STORAGE_KEYS.GROUP_NOTIFICATIONS,
      JSON.stringify([
        {
          id: 'notif_c1',
          groupId: 'group_1',
          groupName: 'Team Alpha',
          courseId: 'course_1',
          assignmentId: 'assignment_2',
          assignmentName: 'Team Capstone',
          leaderId: 'user_student_1',
          studentId: 'user_student_2',
          studentName: 'Priya Verma',
          joinedAt: '2026-12-20T10:00:00.000Z',
          read: false,
        },
      ])
    );

    const prof = SEED_USERS.find((u) => u.id === 'user_prof_1');
    saveSessionToken(createSimulatedToken(prof));

    const profView = renderApp(['/professor']);
    expect(
      screen.getByText('Modern Frontend Architecture')
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /delete course cs301/i }));
    const confirmDialog = screen.getByRole('dialog');
    fireEvent.click(
      within(confirmDialog).getByRole('button', { name: /delete course/i })
    );

    // Course removed immediately from Professor Dashboard
    expect(
      screen.queryByText('Modern Frontend Architecture')
    ).not.toBeInTheDocument();

    // Cascading removal across every localStorage collection
    const remainingCourses = JSON.parse(
      window.localStorage.getItem(STORAGE_KEYS.COURSES)
    );
    const remainingAssignments = JSON.parse(
      window.localStorage.getItem(STORAGE_KEYS.ASSIGNMENTS)
    );
    const remainingGroups = JSON.parse(
      window.localStorage.getItem(STORAGE_KEYS.GROUPS)
    );
    const remainingTasks = JSON.parse(
      window.localStorage.getItem(STORAGE_KEYS.GROUP_TASKS)
    );
    const remainingNotifs = JSON.parse(
      window.localStorage.getItem(STORAGE_KEYS.GROUP_NOTIFICATIONS)
    );
    const remainingIndSubs = JSON.parse(
      window.localStorage.getItem(STORAGE_KEYS.INDIVIDUAL_SUBMISSIONS)
    );
    const remainingGrpSubs = JSON.parse(
      window.localStorage.getItem(STORAGE_KEYS.GROUP_SUBMISSIONS)
    );

    expect(remainingCourses.some((c) => c.id === 'course_1')).toBe(false);
    expect(remainingAssignments.some((a) => a.courseId === 'course_1')).toBe(
      false
    );
    expect(remainingGroups.some((g) => g.courseId === 'course_1')).toBe(false);
    expect(remainingTasks).toHaveLength(0);
    expect(remainingNotifs).toHaveLength(0);
    expect(remainingIndSubs.some((s) => s.courseId === 'course_1')).toBe(false);
    expect(remainingGrpSubs.some((s) => s.courseId === 'course_1')).toBe(false);
    profView.unmount();

    // Also gone from Student Dashboard & direct assignment route
    const aarav = SEED_USERS.find((u) => u.id === 'user_student_1');
    saveSessionToken(createSimulatedToken(aarav));
    renderApp(['/student']);
    expect(
      screen.queryByText('Modern Frontend Architecture')
    ).not.toBeInTheDocument();
  });
});
