import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  FolderGit2,
  Globe,
  HardDrive,
  UserCheck,
} from 'lucide-react';
import { getSubmissionReviewStatus } from '../../utils/calculations';
import { formatLocalDate, formatTimestamp } from '../../utils/dateUtils';
import Modal from '../common/Modal';
import StatusBadge from './StatusBadge';

function SubmissionLinkRow({ icon: Icon, label, url }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-900">
      <div className="flex min-w-0 items-center gap-2.5">
        <Icon
          className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="font-medium text-slate-700 dark:text-slate-200">
            {label}
          </p>
          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
            {url || 'Not provided (optional)'}
          </p>
        </div>
      </div>

      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-950"
        >
          <span>Open</span>
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      ) : (
        <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          Not provided
        </span>
      )}
    </div>
  );
}

export default function AdminSubmissionDetailModal({
  isOpen,
  onClose,
  assignment,
  student,
  record,
  onMarkReviewed,
}) {
  if (!assignment || !student || !record) return null;

  const isSubmitted = record.status === 'submitted';
  const reviewStatus = getSubmissionReviewStatus(record);
  const isReviewed = reviewStatus === 'reviewed';
  const profile = record.studentProfile || student;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Student Submission Details"
      description={`Reviewing ${profile.name}'s submission for "${assignment.title}".`}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-4">
        {/* Student & Assignment Profile Summary */}
        <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Student Profile</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusBadge status={record.status} />
              {isSubmitted && <StatusBadge status={reviewStatus} />}
            </div>
          </div>

          <dl className="mt-3 grid gap-2.5 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Full Name</dt>
              <dd className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                {profile.name}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Email</dt>
              <dd className="mt-0.5 truncate font-medium text-slate-900 dark:text-slate-100">
                {profile.email}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Role</dt>
              <dd className="mt-0.5 font-medium capitalize text-slate-900 dark:text-slate-100">
                {profile.role || 'student'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Student ID</dt>
              <dd className="mt-0.5 font-mono text-[11px] font-medium text-slate-800 dark:text-slate-200">
                {profile.id}
              </dd>
            </div>
          </dl>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs dark:border-slate-700">
            <div>
              <span className="text-slate-500 dark:text-slate-400">
                Assignment:{' '}
              </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {assignment.title}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Due: {formatLocalDate(assignment.dueDate)}</span>
            </span>
          </div>
        </section>

        {isSubmitted ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span>
                Submitted at:{' '}
                <strong className="text-slate-900 dark:text-slate-100">
                  {formatTimestamp(record.submittedAt)}
                </strong>
              </span>
              {isReviewed && record.reviewedAt && (
                <span>
                  Reviewed at:{' '}
                  <strong className="text-indigo-700 dark:text-indigo-300">
                    {formatTimestamp(record.reviewedAt)}
                  </strong>
                </span>
              )}
            </div>

            <div className="space-y-2.5">
              <SubmissionLinkRow
                icon={FolderGit2}
                label="GitHub Repository URL"
                url={record.githubUrl}
              />
              <SubmissionLinkRow
                icon={Globe}
                label="Live Project URL"
                url={record.liveUrl}
              />
              <SubmissionLinkRow
                icon={HardDrive}
                label="Google Drive Submission URL"
                url={record.driveUrl}
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60">
              <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Student Submission Description
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                {record.description || 'No description provided.'}
              </p>
            </div>
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center dark:border-slate-700 dark:bg-slate-800/40">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              Awaiting student submission
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {profile.name} has not confirmed submission for this assignment
              yet.
            </p>
          </div>
        )}

        <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-end dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Close
          </button>

          {isSubmitted && !isReviewed && (
            <button
              type="button"
              onClick={() => onMarkReviewed(assignment.id, student.id)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Mark as Reviewed</span>
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
