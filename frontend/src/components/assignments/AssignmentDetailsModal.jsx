import {
  Calendar,
  Clock,
  ExternalLink,
  FileText,
  HardDrive,
  UserCheck,
} from 'lucide-react';
import Modal from '../common/Modal';
import StatusBadge from './StatusBadge';
import { formatDateTime, formatTimestamp } from '../../utils/dateUtils';

export default function AssignmentDetailsModal({
  isOpen,
  onClose,
  assignment,
  course,
  professor,
  isSubmitted = false,
  isOverdue = false,
}) {
  if (!assignment || !course) return null;

  const isGroup = assignment.submissionType === 'group';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={assignment.title}
      description={`Read-only assignment specification for ${course.code} — ${course.name}`}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={isGroup ? 'group' : 'individual'} />
          <StatusBadge status={isSubmitted ? 'submitted' : 'pending'} />
          {isOverdue && <StatusBadge status="overdue" />}
        </div>

        {/* Assignment Metadata Grid */}
        <section className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Assignment &amp; Course Information
          </p>
          <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
            <div>
              <dt className="font-medium text-slate-500 dark:text-slate-400">
                Assignment ID
              </dt>
              <dd className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-slate-100">
                {assignment.id}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500 dark:text-slate-400">
                Submission Type
              </dt>
              <dd className="mt-0.5 font-semibold text-slate-900 capitalize dark:text-slate-100">
                {assignment.submissionType} Submission
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500 dark:text-slate-400">
                Course Name
              </dt>
              <dd className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                {course.name} ({course.code})
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500 dark:text-slate-400">
                Course ID
              </dt>
              <dd className="mt-0.5 font-mono font-medium text-slate-900 dark:text-slate-100">
                {course.id}
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400">
                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Professor Name</span>
              </dt>
              <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                {professor?.name || 'Instructor'}
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Assignment Deadline</span>
              </dt>
              <dd
                className={`mt-0.5 font-semibold ${
                  isOverdue
                    ? 'text-rose-700 dark:text-rose-400'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {formatDateTime(assignment.deadline)}
              </dd>
            </div>
            {assignment.createdAt && (
              <div>
                <dt className="flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Published / Created Date</span>
                </dt>
                <dd className="mt-0.5 font-medium text-slate-700 dark:text-slate-300">
                  {formatTimestamp(assignment.createdAt)}
                </dd>
              </div>
            )}
          </dl>
        </section>

        {/* Full Description */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Assignment Instructions &amp; Description</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-slate-800 dark:text-slate-200">
            {assignment.description}
          </p>
        </section>

        {/* Google Drive Assignment Resource Link */}
        <section className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-800/70 dark:bg-indigo-950/40">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-800 dark:text-indigo-300">
            <HardDrive className="h-4 w-4" aria-hidden="true" />
            <span>Google Drive Assignment Link</span>
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Open the assignment folder or supporting instructions below in a new
            browser tab.
          </p>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-indigo-200/80 bg-white px-3 py-2.5 dark:border-indigo-900/60 dark:bg-slate-900">
            <a
              href={assignment.oneDriveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0 flex-1 truncate text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              {assignment.oneDriveLink}
            </a>
            <a
              href={assignment.oneDriveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
            >
              <span>Open Drive Link</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>

        <div className="flex justify-end border-t border-slate-200 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
