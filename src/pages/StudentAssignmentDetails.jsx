import { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FolderGit2,
  Globe,
  HardDrive,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import StatusBadge from '../components/assignments/StatusBadge';
import StudentSubmissionModal from '../components/assignments/StudentSubmissionModal';
import EmptyState from '../components/common/EmptyState';
import { useApp } from '../context/AppContext';
import {
  getStudentSubmissionRecord,
  isAssignmentOverdueForStudent,
} from '../utils/calculations';
import { formatLocalDate, formatTimestamp } from '../utils/dateUtils';

export default function StudentAssignmentDetails() {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const { activeUser, visibleAssignments, confirmStudentSubmission } = useApp();
  const [submissionOpen, setSubmissionOpen] = useState(false);

  const assignment = visibleAssignments.find(
    (item) => item.id === assignmentId
  );

  if (!assignment) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="Assignment not found"
        description="This assignment does not exist or is not assigned to your student account."
        actionLabel="Back to Student Dashboard"
        onAction={() => navigate('/student')}
      />
    );
  }

  const submissionRecord = getStudentSubmissionRecord(
    assignment,
    activeUser.id
  );
  const isSubmitted = submissionRecord.status === 'submitted';
  const isOverdue = isAssignmentOverdueForStudent(assignment, activeUser.id);

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/student"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100">
                {assignment.title}
              </h1>
              <StatusBadge status={submissionRecord.status} />
              {isOverdue && <StatusBadge status="overdue" />}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Assigned to {activeUser.name} ({activeUser.email})
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
          <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Instructions
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
            {assignment.description}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Due Date: {formatLocalDate(assignment.dueDate)}</span>
          </span>

          <a
            href={assignment.driveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-950"
          >
            <span>Open Drive Link</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
          {isSubmitted ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Submitted</span>
                </span>
                {submissionRecord.submittedAt && (
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Submitted on {formatTimestamp(submissionRecord.submittedAt)}
                  </span>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60">
                <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Your Submission Details
                </h2>

                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {submissionRecord.githubUrl && (
                    <a
                      href={submissionRecord.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-800 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-600 dark:hover:text-indigo-400"
                    >
                      <span className="inline-flex items-center gap-2 truncate">
                        <FolderGit2
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">GitHub Repository</span>
                      </span>
                      <ExternalLink
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    </a>
                  )}

                  {submissionRecord.liveUrl ? (
                    <a
                      href={submissionRecord.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-800 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-600 dark:hover:text-indigo-400"
                    >
                      <span className="inline-flex items-center gap-2 truncate">
                        <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">Live Project URL</span>
                      </span>
                      <ExternalLink
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    </a>
                  ) : (
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-100/70 px-3 py-2.5 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
                      <span className="inline-flex items-center gap-2 truncate">
                        <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">Live URL: Not provided</span>
                      </span>
                    </div>
                  )}

                  {submissionRecord.driveUrl && (
                    <a
                      href={submissionRecord.driveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-800 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-600 dark:hover:text-indigo-400"
                    >
                      <span className="inline-flex items-center gap-2 truncate">
                        <HardDrive
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">Drive Submission</span>
                      </span>
                      <ExternalLink
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    </a>
                  )}
                </div>

                {submissionRecord.description && (
                  <div className="mt-3 border-t border-slate-200 pt-3 dark:border-slate-700">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Submission Description
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                      {submissionRecord.description}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Upload your work via the external Drive link first, then enter
                your submission links and confirm.
              </p>
              <button
                type="button"
                onClick={() => setSubmissionOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Yes, I have submitted</span>
              </button>
            </div>
          )}
        </div>
      </section>

      <StudentSubmissionModal
        isOpen={submissionOpen}
        assignment={assignment}
        onClose={() => setSubmissionOpen(false)}
        onConfirmSubmission={confirmStudentSubmission}
      />
    </div>
  );
}
