export const SEED_USERS = [
  {
    id: 'user_admin_1',
    name: 'Sandeep Kumar',
    email: 'sandeep.kumar@joineazy.edu',
    role: 'admin',
  },
  {
    id: 'user_admin_2',
    name: 'Neha Sharma',
    email: 'neha.sharma@joineazy.edu',
    role: 'admin',
  },
  {
    id: 'user_student_1',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@joineazy.edu',
    role: 'student',
  },
  {
    id: 'user_student_2',
    name: 'Priya Verma',
    email: 'priya.verma@joineazy.edu',
    role: 'student',
  },
  {
    id: 'user_student_3',
    name: 'Rahul Kumar',
    email: 'rahul.kumar@joineazy.edu',
    role: 'student',
  },
  {
    id: 'user_student_4',
    name: 'Ananya Singh',
    email: 'ananya.singh@joineazy.edu',
    role: 'student',
  },
  {
    id: 'user_student_5',
    name: 'Rohan Gupta',
    email: 'rohan.gupta@joineazy.edu',
    role: 'student',
  },
];

export const SEED_ASSIGNMENTS = [
  {
    id: 'assignment_1',
    title: 'Build a Responsive Landing Page',
    description:
      'Create a responsive academic portal landing page using React and Tailwind CSS with mobile-first breakpoints and semantic HTML.',
    dueDate: '2026-12-25',
    driveUrl: 'https://drive.google.com/drive/folders/cs301-landing-page-brief',
    createdBy: 'user_admin_1',
    assignedStudentIds: [
      'user_student_1',
      'user_student_2',
      'user_student_3',
      'user_student_4',
      'user_student_5',
    ],
    submissions: {
      user_student_1: {
        status: 'submitted',
        submittedAt: '2026-12-16T10:30:00.000Z',
        githubUrl: 'https://github.com/aaravsharma/responsive-landing-page',
        liveUrl: 'https://aarav-landing.vercel.app',
        driveUrl: 'https://drive.google.com/file/d/aarav-landing-submission/view',
        description:
          'Built a responsive React and Tailwind CSS landing page with semantic landmarks, accessible buttons, and mobile navigation.',
        reviewStatus: 'reviewed',
        reviewedAt: '2026-12-16T15:00:00.000Z',
        reviewedBy: 'user_admin_1',
        studentProfile: {
          id: 'user_student_1',
          name: 'Aarav Sharma',
          email: 'aarav.sharma@joineazy.edu',
          role: 'student',
        },
      },
      user_student_2: {
        status: 'not_submitted',
        submittedAt: null,
      },
      user_student_3: {
        status: 'submitted',
        submittedAt: '2026-12-16T14:15:00.000Z',
        githubUrl: 'https://github.com/rahulkumar/joineazy-landing',
        liveUrl: 'https://rahul-landing.netlify.app',
        driveUrl: 'https://drive.google.com/file/d/rahul-landing-submission/view',
        description:
          'Implemented hero section, feature grid, and responsive breakpoints tested across 375px, 768px, and 1280px viewports.',
        reviewStatus: 'pending_review',
        reviewedAt: null,
        reviewedBy: null,
        studentProfile: {
          id: 'user_student_3',
          name: 'Rahul Kumar',
          email: 'rahul.kumar@joineazy.edu',
          role: 'student',
        },
      },
      user_student_4: {
        status: 'not_submitted',
        submittedAt: null,
      },
      user_student_5: {
        status: 'submitted',
        submittedAt: '2026-12-17T08:15:00.000Z',
        githubUrl: 'https://github.com/rohangupta/academic-portal-ui',
        liveUrl: '',
        driveUrl: 'https://drive.google.com/file/d/rohan-portal-submission/view',
        description:
          'Completed responsive landing page layout with accessible headings, responsive grid cards, and Drive documentation.',
        reviewStatus: 'pending_review',
        reviewedAt: null,
        reviewedBy: null,
        studentProfile: {
          id: 'user_student_5',
          name: 'Rohan Gupta',
          email: 'rohan.gupta@joineazy.edu',
          role: 'student',
        },
      },
    },
    createdAt: '2026-12-10T09:00:00.000Z',
    updatedAt: '2026-12-10T09:00:00.000Z',
  },
  {
    id: 'assignment_2',
    title: 'REST API Integration & Error Handling',
    description:
      'Implement resilient data fetching states (loading, empty, and retryable error views) and document your API response contracts.',
    dueDate: '2026-12-14',
    driveUrl: 'https://drive.google.com/drive/folders/cs301-api-integration-brief',
    createdBy: 'user_admin_1',
    assignedStudentIds: ['user_student_1', 'user_student_2', 'user_student_3'],
    submissions: {
      user_student_1: {
        status: 'not_submitted',
        submittedAt: null,
      },
      user_student_2: {
        status: 'not_submitted',
        submittedAt: null,
      },
      user_student_3: {
        status: 'submitted',
        submittedAt: '2026-12-14T08:45:00.000Z',
        githubUrl: 'https://github.com/rahulkumar/rest-api-error-handling',
        liveUrl: 'https://rahul-api-lab.vercel.app',
        driveUrl: 'https://drive.google.com/file/d/rahul-api-report/view',
        description:
          'Added loading skeletons, retryable error boundaries, and documented JSON response contracts in the uploaded Drive PDF.',
        reviewStatus: 'pending_review',
        reviewedAt: null,
        reviewedBy: null,
        studentProfile: {
          id: 'user_student_3',
          name: 'Rahul Kumar',
          email: 'rahul.kumar@joineazy.edu',
          role: 'student',
        },
      },
    },
    createdAt: '2026-12-05T11:00:00.000Z',
    updatedAt: '2026-12-05T11:00:00.000Z',
  },
  {
    id: 'assignment_3',
    title: 'Accessibility Audit Report (WCAG 2.1)',
    description:
      'Audit keyboard navigation, focus traps in dialogs, color contrast ratios, and screen-reader labels across the core dashboard views.',
    dueDate: '2026-12-28',
    driveUrl: 'https://drive.google.com/drive/folders/cs301-accessibility-audit-brief',
    createdBy: 'user_admin_1',
    assignedStudentIds: ['user_student_1', 'user_student_4'],
    submissions: {
      user_student_1: {
        status: 'submitted',
        submittedAt: '2026-12-17T09:10:00.000Z',
        githubUrl: 'https://github.com/aaravsharma/wcag-audit-dashboard',
        liveUrl: 'https://aarav-wcag.vercel.app',
        driveUrl: 'https://drive.google.com/file/d/aarav-wcag-report/view',
        description:
          'Audited keyboard focus order, ARIA dialog roles, and color contrast ratios with detailed remediation notes.',
        reviewStatus: 'reviewed',
        reviewedAt: '2026-12-17T12:15:00.000Z',
        reviewedBy: 'user_admin_1',
        studentProfile: {
          id: 'user_student_1',
          name: 'Aarav Sharma',
          email: 'aarav.sharma@joineazy.edu',
          role: 'student',
        },
      },
      user_student_4: {
        status: 'submitted',
        submittedAt: '2026-12-17T11:05:00.000Z',
        githubUrl: 'https://github.com/ananyasingh/a11y-checklist-lab',
        liveUrl: 'https://ananya-a11y.netlify.app',
        driveUrl: 'https://drive.google.com/file/d/ananya-a11y-report/view',
        description:
          'Verified screen-reader announcements, aria-describedby error binding, and Escape-key modal dismissal across all screens.',
        reviewStatus: 'pending_review',
        reviewedAt: null,
        reviewedBy: null,
        studentProfile: {
          id: 'user_student_4',
          name: 'Ananya Singh',
          email: 'ananya.singh@joineazy.edu',
          role: 'student',
        },
      },
    },
    createdAt: '2026-12-11T15:30:00.000Z',
    updatedAt: '2026-12-11T15:30:00.000Z',
  },
  {
    id: 'assignment_4',
    title: 'State Management & Offline Persistence Lab',
    description:
      'Build a normalized React state layer with resilient client-side persistence, schema validation, and derived progress metrics.',
    dueDate: '2026-12-22',
    driveUrl: 'https://drive.google.com/drive/folders/cs302-state-persistence-brief',
    createdBy: 'user_admin_2',
    assignedStudentIds: ['user_student_2', 'user_student_3', 'user_student_4'],
    submissions: {
      user_student_2: {
        status: 'not_submitted',
        submittedAt: null,
      },
      user_student_3: {
        status: 'not_submitted',
        submittedAt: null,
      },
      user_student_4: {
        status: 'submitted',
        submittedAt: '2026-12-16T16:40:00.000Z',
        githubUrl: 'https://github.com/ananyasingh/state-persistence-lab',
        liveUrl: 'https://ananya-state.vercel.app',
        driveUrl: 'https://drive.google.com/file/d/ananya-state-report/view',
        description:
          'Implemented normalized state selectors, schema validation, and automatic corruption recovery with unit tests.',
        reviewStatus: 'pending_review',
        reviewedAt: null,
        reviewedBy: null,
        studentProfile: {
          id: 'user_student_4',
          name: 'Ananya Singh',
          email: 'ananya.singh@joineazy.edu',
          role: 'student',
        },
      },
    },
    createdAt: '2026-12-12T10:00:00.000Z',
    updatedAt: '2026-12-12T10:00:00.000Z',
  },
  {
    id: 'assignment_5',
    title: 'Tailwind Design System Components',
    description:
      'Deliver reusable button, badge, modal, and stat card primitives supporting both light and dark themes with consistent spacing tokens.',
    dueDate: '2026-12-15',
    driveUrl: 'https://drive.google.com/drive/folders/cs302-design-system-brief',
    createdBy: 'user_admin_2',
    assignedStudentIds: [
      'user_student_1',
      'user_student_2',
      'user_student_3',
      'user_student_4',
      'user_student_5',
    ],
    submissions: {
      user_student_1: {
        status: 'submitted',
        submittedAt: '2026-12-14T20:00:00.000Z',
        githubUrl: 'https://github.com/aaravsharma/tailwind-design-system',
        liveUrl: 'https://aarav-ds.vercel.app',
        driveUrl: 'https://drive.google.com/file/d/aarav-ds-submission/view',
        description:
          'Created light and dark themed Button, Badge, Modal, and StatCard primitives with unit test coverage.',
        reviewStatus: 'reviewed',
        reviewedAt: '2026-12-15T11:00:00.000Z',
        reviewedBy: 'user_admin_2',
        studentProfile: {
          id: 'user_student_1',
          name: 'Aarav Sharma',
          email: 'aarav.sharma@joineazy.edu',
          role: 'student',
        },
      },
      user_student_2: {
        status: 'submitted',
        submittedAt: '2026-12-15T09:30:00.000Z',
        githubUrl: 'https://github.com/priyaverma/ui-primitives-tailwind',
        liveUrl: '',
        driveUrl: 'https://drive.google.com/file/d/priya-ui-submission/view',
        description:
          'Built reusable Tailwind component library with accessible focus rings, dark mode support, and responsive layouts.',
        reviewStatus: 'pending_review',
        reviewedAt: null,
        reviewedBy: null,
        studentProfile: {
          id: 'user_student_2',
          name: 'Priya Verma',
          email: 'priya.verma@joineazy.edu',
          role: 'student',
        },
      },
      user_student_3: {
        status: 'not_submitted',
        submittedAt: null,
      },
      user_student_4: {
        status: 'not_submitted',
        submittedAt: null,
      },
      user_student_5: {
        status: 'not_submitted',
        submittedAt: null,
      },
    },
    createdAt: '2026-12-08T13:00:00.000Z',
    updatedAt: '2026-12-08T13:00:00.000Z',
  },
];
