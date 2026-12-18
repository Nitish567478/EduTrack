import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { STORAGE_KEYS } from '../services/storageService';

function renderWithRouter(initialEntries = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <App />
    </MemoryRouter>
  );
}

describe('Joineazy Assignment & Review Dashboard', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('redirects unauthenticated users to /login and shows role-first cards', () => {
    renderWithRouter(['/admin']);

    expect(
      screen.getByRole('heading', { name: /^edutrack$/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: /admin login/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /student login/i })
    ).toBeInTheDocument();

    expect(screen.queryByText('Sandeep Kumar')).not.toBeInTheDocument();
    expect(screen.queryByText('Aarav Sharma')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /admin login/i }));
    expect(screen.getByText('Sandeep Kumar')).toBeInTheDocument();
    expect(screen.getByText('Neha Sharma')).toBeInTheDocument();
    expect(screen.queryByText('Aarav Sharma')).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /back to role selection/i })
    );
    expect(screen.queryByText('Sandeep Kumar')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /student login/i }));
    expect(screen.getByText('Aarav Sharma')).toBeInTheDocument();
    expect(screen.getByText('Rohan Gupta')).toBeInTheDocument();
    expect(screen.queryByText('Sandeep Kumar')).not.toBeInTheDocument();
  });

  it('prevents Admins from accessing Student routes and Students from accessing Admin routes', () => {
    window.localStorage.setItem(STORAGE_KEYS.ACTIVE_USER, 'user_student_2');
    const { unmount } = renderWithRouter(['/admin']);
    expect(screen.getByText(/welcome back, priya verma/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /^logout$/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /reset workspace/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /switch user/i })
    ).not.toBeInTheDocument();
    unmount();

    window.localStorage.setItem(STORAGE_KEYS.ACTIVE_USER, 'user_admin_1');
    const adminRender = renderWithRouter(['/student']);
    expect(
      screen.getByText(/admin workspace — sandeep kumar/i)
    ).toBeInTheDocument();
    adminRender.unmount();

    // Logged-in Admin attempting to visit /login or /login/admin is redirected to /admin
    const loginAttempt = renderWithRouter(['/login/admin']);
    expect(
      screen.getByText(/admin workspace — sandeep kumar/i)
    ).toBeInTheDocument();

    // Clicking Logout clears session, goes to /login, and prevents reopening /admin
    fireEvent.click(screen.getByRole('button', { name: /^logout$/i }));
    expect(
      screen.getByRole('button', { name: /admin login/i })
    ).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEYS.ACTIVE_USER)).toBeNull();
    loginAttempt.unmount();

    renderWithRouter(['/admin']);
    expect(
      screen.getByRole('button', { name: /admin login/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/admin workspace — sandeep kumar/i)
    ).not.toBeInTheDocument();
  });

  it('redirects invalid /login/:role parameter safely back to /login role cards', () => {
    renderWithRouter(['/login/invalid-role']);
    expect(
      screen.getByRole('button', { name: /admin login/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /student login/i })
    ).toBeInTheDocument();
  });

  it('renders a 404 Not Found page for unknown routes', () => {
    renderWithRouter(['/non-existent-route']);
    expect(screen.getByText(/404 error/i)).toBeInTheDocument();
    expect(screen.getByText(/page not found/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /go to login/i })).toBeInTheDocument();
  });

  it('validates user selection on login and supports Student Dashboard & Assignment Details', () => {
    renderWithRouter(['/login']);

    fireEvent.click(screen.getByRole('button', { name: /student login/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /continue to dashboard/i })
    );
    expect(
      screen.getByText(/please select an account before continuing/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText('Priya Verma'));
    fireEvent.click(
      screen.getByRole('button', { name: /continue to dashboard/i })
    );

    expect(screen.getByText(/welcome back, priya verma/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /^logout$/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /reset workspace/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /switch user/i })
    ).not.toBeInTheDocument();
    expect(screen.getByText('Build a Responsive Landing Page')).toBeInTheDocument();
    expect(
      screen.queryByText('Accessibility Audit Report (WCAG 2.1)')
    ).not.toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: /open drive link/i }).length
    ).toBe(4);

    const detailLinks = screen.getAllByRole('link', {
      name: /view details|view submission/i,
    });
    fireEvent.click(detailLinks[0]);
    expect(screen.getByText(/instructions/i)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /back to dashboard/i })
    ).toBeInTheDocument();
  });

  it('submits with read-only profile, optional Live URL, 30-500 char validation, and allows Admin review + persistence', () => {
    const { unmount } = renderWithRouter(['/login']);

    fireEvent.click(screen.getByRole('button', { name: /student login/i }));
    fireEvent.click(screen.getByText('Priya Verma'));
    fireEvent.click(
      screen.getByRole('button', { name: /continue to dashboard/i })
    );

    const submitButtons = screen.getAllByRole('button', {
      name: /yes, i have submitted/i,
    });
    expect(submitButtons.length).toBe(3);

    fireEvent.click(submitButtons[0]);

    const dialog = screen.getByRole('dialog');
    // Read-only student profile and assignment metadata
    expect(within(dialog).getByText('Priya Verma')).toBeInTheDocument();
    expect(
      within(dialog).getByText('priya.verma@joineazy.edu')
    ).toBeInTheDocument();
    expect(within(dialog).getByText('user_student_2')).toBeInTheDocument();
    expect(within(dialog).getByText('0/500')).toBeInTheDocument();

    // Validation catches short description (< 30 chars) and missing required URLs
    fireEvent.change(within(dialog).getByLabelText(/submission description/i), {
      target: { value: 'Too short summary' },
    });
    expect(within(dialog).getByText('17/500')).toBeInTheDocument();

    fireEvent.click(
      within(dialog).getByRole('button', { name: /review & confirm/i })
    );
    expect(
      within(dialog).getByText(/github repository url is required/i)
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(/at least 30 characters/i)
    ).toBeInTheDocument();

    // Fill required fields while leaving optional Live Project URL blank
    fireEvent.change(within(dialog).getByLabelText(/github repository url/i), {
      target: { value: 'https://github.com/priyaverma/api-error-lab' },
    });
    fireEvent.change(
      within(dialog).getByLabelText(/google drive submission url/i),
      {
        target: { value: 'https://drive.google.com/file/d/priya-api/view' },
      }
    );
    fireEvent.change(within(dialog).getByLabelText(/submission description/i), {
      target: {
        value:
          '   Implemented retryable fetch states and documented JSON responses cleanly.   ',
      },
    });

    fireEvent.click(
      within(dialog).getByRole('button', { name: /review & confirm/i })
    );
    expect(
      within(dialog).getByText(/confirm assignment submission/i)
    ).toBeInTheDocument();

    // Cancel keeps status unchanged
    fireEvent.click(within(dialog).getByRole('button', { name: /^cancel$/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      screen.getAllByRole('button', { name: /yes, i have submitted/i }).length
    ).toBe(3);

    // Re-open, fill valid details (no Live Project URL), and confirm submission
    fireEvent.click(
      screen.getAllByRole('button', { name: /yes, i have submitted/i })[0]
    );
    const secondDialog = screen.getByRole('dialog');
    fireEvent.change(
      within(secondDialog).getByLabelText(/github repository url/i),
      {
        target: { value: 'https://github.com/priyaverma/api-error-lab' },
      }
    );
    fireEvent.change(
      within(secondDialog).getByLabelText(/google drive submission url/i),
      {
        target: { value: 'https://drive.google.com/file/d/priya-api/view' },
      }
    );
    fireEvent.change(
      within(secondDialog).getByLabelText(/submission description/i),
      {
        target: {
          value:
            'Implemented retryable fetch states and documented JSON responses cleanly.',
        },
      }
    );
    fireEvent.click(
      within(secondDialog).getByRole('button', { name: /review & confirm/i })
    );
    fireEvent.click(
      within(secondDialog).getByRole('button', { name: /confirm submission/i })
    );

    expect(
      screen.getAllByRole('button', { name: /yes, i have submitted/i }).length
    ).toBe(2);
    expect(screen.getByText('2 of 4 submitted')).toBeInTheDocument();

    // Verify details appear on Student Assignment Details page with optional Live URL note
    fireEvent.click(
      screen.getAllByRole('link', { name: /view submission/i })[0]
    );
    expect(screen.getByText(/your submission details/i)).toBeInTheDocument();
    expect(screen.getByText(/live url: not provided/i)).toBeInTheDocument();
    expect(
      screen.getByText(
        /implemented retryable fetch states and documented json responses cleanly\./i
      )
    ).toBeInTheDocument();
    unmount();

    // Switch to Sandeep Kumar, use Admin Dashboard Submission Review & Mark as Reviewed
    window.localStorage.setItem(STORAGE_KEYS.ACTIVE_USER, 'user_admin_1');
    const adminRender = renderWithRouter(['/admin']);
    const reviewSection = screen.getByRole('region', {
      name: /student submission review/i,
    });
    expect(
      within(reviewSection).getAllByText(
        'REST API Integration & Error Handling'
      ).length
    ).toBeGreaterThan(0);

    const reviewRows = within(reviewSection).getAllByRole('row');
    const targetRow = reviewRows.find(
      (row) =>
        row.textContent?.includes('Priya Verma') &&
        row.textContent?.includes('REST API Integration & Error Handling')
    );
    expect(targetRow).toBeDefined();
    fireEvent.click(
      within(targetRow).getByRole('button', { name: /view submission/i })
    );

    const reviewDialog = screen.getByRole('dialog');
    expect(
      within(reviewDialog).getByText(/student submission details/i)
    ).toBeInTheDocument();
    expect(
      within(reviewDialog).getByText(/pending review/i)
    ).toBeInTheDocument();

    fireEvent.click(
      within(reviewDialog).getByRole('button', { name: /mark as reviewed/i })
    );
    expect(within(reviewDialog).getByText(/^reviewed$/i)).toBeInTheDocument();
    adminRender.unmount();

    // Reload as Sandeep Kumar and verify Reviewed status persisted in localStorage
    const reloadedAdmin = renderWithRouter(['/admin']);
    const persistedAssignments = JSON.parse(
      window.localStorage.getItem(STORAGE_KEYS.ASSIGNMENTS)
    );
    const assignment2 = persistedAssignments.find(
      (a) => a.id === 'assignment_2'
    );
    expect(assignment2.submissions.user_student_2.reviewStatus).toBe(
      'reviewed'
    );
    expect(assignment2.submissions.user_student_2.studentProfile.name).toBe(
      'Priya Verma'
    );
    reloadedAdmin.unmount();
  });

  it('supports Admin Dashboard, Assignment Management, and Assignment Review routes with isolation', () => {
    renderWithRouter(['/login']);

    fireEvent.click(screen.getByRole('button', { name: /admin login/i }));
    fireEvent.click(screen.getByText('Sandeep Kumar'));
    fireEvent.click(
      screen.getByRole('button', { name: /continue to dashboard/i })
    );

    expect(
      screen.getByText(/admin workspace — sandeep kumar/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Build a Responsive Landing Page' })
    ).toBeInTheDocument();
    expect(
      screen.queryByText('State Management & Offline Persistence Lab')
    ).not.toBeInTheDocument();

    // Edit assignment_1 title and verify existing 3/5 submissions remain intact
    fireEvent.click(
      screen.getByRole('button', {
        name: /edit build a responsive landing page/i,
      })
    );

    const titleInput = screen.getByLabelText(/assignment title/i);
    fireEvent.change(titleInput, {
      target: { value: 'Build a Responsive Landing Page v2' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    expect(
      screen.getByRole('heading', {
        name: 'Build a Responsive Landing Page v2',
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/3 submitted · 2 not submitted/i)).toBeInTheDocument();

    // Navigate to Admin Assignment Management route
    fireEvent.click(screen.getByRole('link', { name: /manage assignments/i }));
    expect(
      screen.getByRole('heading', { name: /assignment management/i })
    ).toBeInTheDocument();

    // Navigate to Assignment Review route
    const reviewButtons = screen.getAllByRole('button', { name: /^review$/i });
    fireEvent.click(reviewButtons[0]);
    expect(
      screen.getByText(/assigned student submissions/i)
    ).toBeInTheDocument();
  });
});
