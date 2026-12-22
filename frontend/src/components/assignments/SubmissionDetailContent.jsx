import { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  FolderKanban,
  GitBranch,
  Globe,
  HardDrive,
  User,
  Users,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatTimestamp } from '../../utils/dateUtils';

function LinkCard({ label, url, icon: Icon }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{label}</span>
      </div>
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1.5 inline-flex max-w-full items-center gap-1.5 text-xs font-medium break-all text-indigo-600 hover:underline dark:text-indigo-400"
        >
          <span className="truncate">{url}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </a>
      ) : (
        <p className="mt-1.5 text-xs text-slate-400 italic dark:text-slate-500">
          Not provided
        </p>
      )}
    </div>
  );
}

/**
 * Shared read-only submission details renderer used by both
 * ProfessorSubmissionDetailModal and Student submission inspection.
 */
export default function SubmissionDetailContent({
  submission,
  course,
  assignment,
  showCopyButton = true,
}) {
  const [copied, setCopied] = useState(false);

  if (!submission) return null;

  const isGroup = submission.submissionType === 'group';

  const handleCopyId = async () => {
    const idText = submission.submissionId || submission.id || '';
    if (!idText) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(idText);
      } else {
        const area = document.createElement('textarea');
        area.value = idText;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Submission Overview */}
      <section className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={isGroup ? 'group' : 'individual'} />
            <StatusBadge status={submission.status || 'submitted'} />
          </div>

          {showCopyButton && (
            <button
              type="button"
              onClick={handleCopyId}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Copied ID</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Submission ID</span>
                </>
              )}
            </button>
          )}
        </div>

        <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
          <div>
            <dt className="font-medium text-slate-500 dark:text-slate-400">
              Submission ID
            </dt>
            <dd className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-slate-100">
              {submission.submissionId || submission.id}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500 dark:text-slate-400">
              Submission Date &amp; Time
            </dt>
            <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
              {formatTimestamp(submission.submittedAt)}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500 dark:text-slate-400">
              Course
            </dt>
            <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
              {course?.name || 'Course'} ({course?.code ? `${course.code} · ` : ''}
              <span className="font-mono">{submission.courseId}</span>)
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-500 dark:text-slate-400">
              Assignment
            </dt>
            <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
              {assignment?.title || 'Assignment'} (
              <span className="font-mono">{submission.assignmentId}</span>)
            </dd>
          </div>
        </dl>
      </section>

      {/* Submitter / Student & Group Information */}
      {isGroup ? (
        <section className="rounded-xl border border-violet-200 bg-violet-50/40 p-4 dark:border-violet-900/60 dark:bg-violet-950/20">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-violet-700 uppercase dark:text-violet-300">
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>Group &amp; Member Information</span>
          </div>

          <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
            <div>
              <dt className="font-medium text-slate-500 dark:text-slate-400">
                Group Name
              </dt>
              <dd className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                {submission.groupName}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500 dark:text-slate-400">
                Group ID
              </dt>
              <dd className="mt-0.5 font-mono font-medium text-slate-900 dark:text-slate-100">
                {submission.groupId}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500 dark:text-slate-400">
                Group Leader
              </dt>
              <dd className="mt-0.5 font-medium text-slate-900 dark:text-slate-100">
                {submission.leaderName} ({submission.leaderCode || submission.leaderId})
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500 dark:text-slate-400">
                Leader Email
              </dt>
              <dd className="mt-0.5 text-slate-700 dark:text-slate-300">
                {submission.leaderEmail}
              </dd>
            </div>
          </dl>

          {Array.isArray(submission.members) && submission.members.length > 0 && (
            <div className="mt-3 border-t border-violet-200/70 pt-3 dark:border-violet-800/60">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Group Members ({submission.members.length})
              </p>
              <ul className="mt-2 space-y-1.5">
                {submission.members.map((member) => {
                  const isLeader = member.id === submission.leaderId;
                  return (
                    <li
                      key={member.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs dark:bg-slate-900"
                    >
                      <div>
                        <span className="font-medium text-slate-900 dark:text-slate-100">
                          {member.name}
                        </span>
                        <span className="ml-2 text-slate-500 dark:text-slate-400">
                          {member.email}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {member.studentId || member.id}
                        </span>
                        {isLeader && <StatusBadge status="leader" />}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-xl border border-sky-200 bg-sky-50/40 p-4 dark:border-sky-900/60 dark:bg-sky-950/20">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-sky-700 uppercase dark:text-sky-300">
            <User className="h-4 w-4" aria-hidden="true" />
            <span>Student Information</span>
          </div>

          <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-3">
            <div>
              <dt className="font-medium text-slate-500 dark:text-slate-400">
                Student Name
              </dt>
              <dd className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                {submission.studentName}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500 dark:text-slate-400">
                Student Email
              </dt>
              <dd className="mt-0.5 text-slate-700 dark:text-slate-300">
                {submission.studentEmail}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500 dark:text-slate-400">
                Student ID
              </dt>
              <dd className="mt-0.5 font-mono font-medium text-slate-900 dark:text-slate-100">
                {submission.studentCode || submission.studentId}
              </dd>
            </div>
          </dl>
        </section>
      )}

      {/* Project Details */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-600 uppercase dark:text-slate-400">
          <FolderKanban className="h-4 w-4" aria-hidden="true" />
          <span>Project Submission Details</span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Project Description
          </p>
          <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-wrap text-slate-800 dark:text-slate-200">
            {submission.projectDescription}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <LinkCard
            label="GitHub Repository"
            url={submission.githubUrl}
            icon={GitBranch}
          />
          <LinkCard
            label="Live Project URL"
            url={submission.liveUrl}
            icon={Globe}
          />
          <LinkCard
            label="Google Drive Link"
            url={submission.driveUrl}
            icon={HardDrive}
          />
        </div>

        {submission.notes && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Additional Notes
            </p>
            <p className="mt-1 text-xs leading-relaxed whitespace-pre-wrap text-slate-700 dark:text-slate-300">
              {submission.notes}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
