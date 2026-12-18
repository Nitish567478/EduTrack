import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  Eye,
  Pencil,
  Trash2,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  calculateAssignmentCompletion,
  getStudentSubmissionRecord,
  isAssignmentOverdueForAdmin,
  isAssignmentOverdueForStudent,
} from '../../utils/calculations';
import { formatLocalDate, formatTimestamp } from '../../utils/dateUtils';
import ProgressBar from '../common/ProgressBar';
import StatusBadge from './StatusBadge';

export default function AssignmentCard({
  assignment,
  mode,
  studentId,
  onOpenSubmitConfirm,
  onEdit,
  onDelete,
  onReview,
}) {
  const isStudent = mode === 'student';

  // Student-mode derived state
  const submissionRecord = isStudent
    ? getStudentSubmissionRecord(assignment, studentId)
    : null;
  const isSubmitted = submissionRecord?.status === 'submitted';
  const studentOverdue = isStudent
    ? isAssignmentOverdueForStudent(assignment, studentId)
    : false;

  // Admin-mode derived state
  const completionStats = !isStudent
    ? calculateAssignmentCompletion(assignment)
    : null;
  const adminOverdue = !isStudent
    ? isAssignmentOverdueForAdmin(assignment)
    : false;
  const adminCompleted =
    !isStudent &&
    completionStats.totalAssignedStudents > 0 &&
    completionStats.completion === 100;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {isStudent ? (
              <Link
                to={`/student/assignments/${assignment.id}`}
                className="hover:text-indigo-600 hover:underline focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:hover:text-indigo-400"
              >
                {assignment.title}
              </Link>
            ) : (
              assignment.title
            )}
          </h3>

          <div className="flex flex-wrap items-center gap-1.5">
            {isStudent ? (
              <>
                <StatusBadge status={submissionRecord.status} />
                {studentOverdue && <StatusBadge status="overdue" />}
              </>
            ) : (
              <>
                <StatusBadge
                  status={adminCompleted ? 'completed' : 'in_progress'}
                />
                {adminOverdue && <StatusBadge status="overdue" />}
              </>
            )}
          </div>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {assignment.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Due: {formatLocalDate(assignment.dueDate)}</span>
          </span>

          {!isStudent && (
            <>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {completionStats.totalAssignedStudents} assigned student
                  {completionStats.totalAssignedStudents === 1 ? '' : 's'}
                </span>
              </span>

              <a
                href={assignment.driveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700 hover:underline focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                <span>Open Drive Link</span>
                <ExternalLink
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
              </a>
            </>
          )}
        </div>

        {isStudent && isSubmitted && submissionRecord.submittedAt && (
          <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              Submitted on {formatTimestamp(submissionRecord.submittedAt)}
            </span>
          </p>
        )}

        {!isStudent && (
          <div className="mt-4 rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-200">
                Class Completion: {completionStats.completion}%
              </span>
              <span className="text-slate-600 dark:text-slate-400">
                {completionStats.submittedStudents} submitted ·{' '}
                {completionStats.notSubmittedStudents} not submitted
              </span>
            </div>
            <ProgressBar
              value={completionStats.completion}
              label={`Completion for ${assignment.title}`}
              size="sm"
            />
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
        {isStudent ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={assignment.driveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-950"
              >
                <span>Open Drive Link</span>
                <ExternalLink
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
              </a>

              <Link
                to={`/student/assignments/${assignment.id}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isSubmitted ? 'View Submission' : 'View Details'}</span>
              </Link>
            </div>

            {!isSubmitted && (
              <button
                type="button"
                onClick={() => onOpenSubmitConfirm(assignment)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto dark:focus:ring-offset-slate-900"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Yes, I have submitted</span>
              </button>
            )}
          </>
        ) : (
          <div className="flex w-full flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => onReview(assignment)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:flex-none"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Review Submissions</span>
            </button>
            <button
              type="button"
              onClick={() => onEdit(assignment)}
              aria-label={`Edit ${assignment.title}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete(assignment)}
              aria-label={`Delete ${assignment.title}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 transition hover:bg-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-500 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-950"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
