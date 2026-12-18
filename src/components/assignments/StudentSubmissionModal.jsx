import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FolderGit2,
  Globe,
  HardDrive,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatLocalDate } from '../../utils/dateUtils';
import {
  SUBMISSION_DESCRIPTION_MAX,
  SUBMISSION_DESCRIPTION_MIN,
  validateSubmissionForm,
} from '../../utils/validators';
import Modal from '../common/Modal';

const INITIAL_VALUES = {
  githubUrl: '',
  liveUrl: '',
  driveUrl: '',
  description: '',
};

export default function StudentSubmissionModal({
  isOpen,
  assignment,
  onClose,
  onConfirmSubmission,
}) {
  const { activeUser } = useApp();
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState('form'); // 'form' | 'confirm'

  useEffect(() => {
    if (isOpen) {
      setValues(INITIAL_VALUES);
      setErrors({});
      setStep('form');
    }
  }, [isOpen, assignment?.id]);

  if (!assignment || !activeUser) return null;

  const trimmedDescription = values.description.trim();
  const descriptionLength = values.description.length;

  const handleFieldChange = (field, nextValue) => {
    const normalizedValue =
      field === 'description'
        ? nextValue.slice(0, SUBMISSION_DESCRIPTION_MAX)
        : nextValue;

    setValues((prev) => ({ ...prev, [field]: normalizedValue }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  };

  const handleFormContinue = (event) => {
    event.preventDefault();
    const cleanedValues = {
      githubUrl: values.githubUrl.trim(),
      liveUrl: values.liveUrl.trim(),
      driveUrl: values.driveUrl.trim(),
      description: values.description.trim(),
    };

    const validationErrors = validateSubmissionForm(cleanedValues);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setValues(cleanedValues);
    setStep('confirm');
  };

  const handleFinalConfirm = () => {
    onConfirmSubmission(assignment.id, {
      githubUrl: values.githubUrl.trim(),
      liveUrl: values.liveUrl.trim(),
      driveUrl: values.driveUrl.trim(),
      description: values.description.trim(),
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        step === 'confirm'
          ? 'Confirm Assignment Submission'
          : 'Submit Assignment Details'
      }
      description={
        step === 'confirm'
          ? `Confirming will mark "${assignment.title}" as Submitted and save your submission for admin review.`
          : 'Verify your student profile and provide your project submission details.'
      }
      maxWidthClass="max-w-xl"
    >
      {/* Read-only Student & Assignment Information */}
      <section
        aria-label="Student and assignment information"
        className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60"
      >
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
          <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Student Information (Read-Only)</span>
        </div>

        <dl className="mt-3 grid gap-2.5 text-xs sm:grid-cols-2">
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Full Name</dt>
            <dd className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
              {activeUser.name}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Email</dt>
            <dd className="mt-0.5 truncate font-medium text-slate-900 dark:text-slate-100">
              {activeUser.email}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Role</dt>
            <dd className="mt-0.5 font-medium capitalize text-slate-900 dark:text-slate-100">
              {activeUser.role}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Student ID</dt>
            <dd className="mt-0.5 font-mono text-[11px] font-medium text-slate-800 dark:text-slate-200">
              {activeUser.id}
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

      {step === 'form' ? (
        <form onSubmit={handleFormContinue} className="space-y-4" noValidate>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-3.5 py-2.5 text-xs dark:border-indigo-900/60 dark:bg-indigo-950/30">
            <span className="text-slate-700 dark:text-slate-300">
              Upload your files to the assignment Drive folder first:
            </span>
            <a
              href={assignment.driveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              <span>Open Drive Link</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div>
            <label
              htmlFor="submission-github-url"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              GitHub Repository URL <span className="text-rose-600">*</span>
            </label>
            <input
              id="submission-github-url"
              type="url"
              value={values.githubUrl}
              onChange={(e) => handleFieldChange('githubUrl', e.target.value)}
              aria-invalid={Boolean(errors.githubUrl)}
              aria-describedby={
                errors.githubUrl ? 'submission-github-error' : undefined
              }
              placeholder="https://github.com/username/project-repo"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.githubUrl && (
              <p
                id="submission-github-error"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.githubUrl}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="submission-live-url"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Live Project URL
              </label>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Optional
              </span>
            </div>
            <input
              id="submission-live-url"
              type="url"
              value={values.liveUrl}
              onChange={(e) => handleFieldChange('liveUrl', e.target.value)}
              aria-invalid={Boolean(errors.liveUrl)}
              aria-describedby={
                errors.liveUrl ? 'submission-live-error' : undefined
              }
              placeholder="https://your-project.vercel.app (optional)"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.liveUrl && (
              <p
                id="submission-live-error"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.liveUrl}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="submission-drive-url"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Google Drive Submission URL{' '}
              <span className="text-rose-600">*</span>
            </label>
            <input
              id="submission-drive-url"
              type="url"
              value={values.driveUrl}
              onChange={(e) => handleFieldChange('driveUrl', e.target.value)}
              aria-invalid={Boolean(errors.driveUrl)}
              aria-describedby={
                errors.driveUrl ? 'submission-drive-error' : undefined
              }
              placeholder="https://drive.google.com/file/d/..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.driveUrl && (
              <p
                id="submission-drive-error"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.driveUrl}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="submission-description"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Submission Description <span className="text-rose-600">*</span>
              </label>
              <span
                aria-live="polite"
                className={`text-xs font-medium tabular-nums ${
                  trimmedDescription.length > 0 &&
                  trimmedDescription.length < SUBMISSION_DESCRIPTION_MIN
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {descriptionLength}/{SUBMISSION_DESCRIPTION_MAX}
              </span>
            </div>
            <textarea
              id="submission-description"
              rows={3}
              maxLength={SUBMISSION_DESCRIPTION_MAX}
              value={values.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              onBlur={() =>
                setValues((prev) => ({
                  ...prev,
                  description: prev.description.trim(),
                }))
              }
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description
                  ? 'submission-description-error submission-description-hint'
                  : 'submission-description-hint'
              }
              placeholder="Summarize what you built, tested, and uploaded (minimum 30 characters)..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <p
              id="submission-description-hint"
              className="mt-1 text-[11px] text-slate-500 dark:text-slate-400"
            >
              Minimum {SUBMISSION_DESCRIPTION_MIN} characters, maximum{' '}
              {SUBMISSION_DESCRIPTION_MAX} characters.
            </p>
            {errors.description && (
              <p
                id="submission-description-error"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.description}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
            >
              <span>Review &amp; Confirm</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-800 dark:bg-slate-800/60">
            <div className="flex items-start gap-2.5">
              <FolderGit2
                className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  GitHub Repository
                </p>
                <p className="truncate font-medium text-slate-900 dark:text-slate-100">
                  {values.githubUrl.trim()}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Globe
                className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Live Project URL
                </p>
                <p className="truncate font-medium text-slate-900 dark:text-slate-100">
                  {values.liveUrl.trim() || 'Not provided (optional)'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <HardDrive
                className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Google Drive Submission
                </p>
                <p className="truncate font-medium text-slate-900 dark:text-slate-100">
                  {values.driveUrl.trim()}
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-2.5 dark:border-slate-700">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Submission Description
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                {values.description.trim()}
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400">
            Are you sure you want to submit these details for{' '}
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {assignment.title}
            </span>
            ? Once confirmed, your status will change to Submitted.
          </p>

          <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
            <button
              type="button"
              onClick={() => setStep('form')}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Edit Details</span>
            </button>

            <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleFinalConfirm}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Confirm Submission</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
