import { GitBranch, Globe, HardDrive } from 'lucide-react';
import {
  SUBMISSION_WORD_LIMITS,
  countWords,
} from '../../utils/validators';

export default function SubmissionFormFields({
  idPrefix,
  submissionType = 'individual',
  values,
  errors,
  onFieldChange,
}) {
  const limits =
    SUBMISSION_WORD_LIMITS[submissionType] || SUBMISSION_WORD_LIMITS.individual;
  const wordCount = countWords(values.projectDescription);
  const isUnderMin = wordCount > 0 && wordCount < limits.min;
  const isOverMax = wordCount > limits.max;
  const isWordCountValid = wordCount >= limits.min && wordCount <= limits.max;

  const counterColor = isOverMax
    ? 'text-rose-600 dark:text-rose-400'
    : isUnderMin
      ? 'text-amber-700 dark:text-amber-400'
      : isWordCountValid
        ? 'text-emerald-700 dark:text-emerald-400'
        : 'text-slate-500 dark:text-slate-400';

  return (
    <div className="space-y-4">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={`${idPrefix}-description`}
            className="block text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            Project Description <span className="text-rose-600">*</span>
          </label>
          <span
            data-testid={`${idPrefix}-word-count`}
            className={`text-xs font-semibold ${counterColor}`}
          >
            {wordCount} / {limits.max} words (min {limits.min})
          </span>
        </div>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Explain what you developed, core features, and how the project works
          ({limits.min} to {limits.max} words required).
        </p>
        <textarea
          id={`${idPrefix}-description`}
          rows={4}
          value={values.projectDescription}
          onChange={(e) => onFieldChange('projectDescription', e.target.value)}
          aria-invalid={Boolean(errors.projectDescription)}
          aria-describedby={
            errors.projectDescription ? `${idPrefix}-description-err` : undefined
          }
          placeholder={`Write at least ${limits.min} words describing architecture, implemented features, and verification steps...`}
          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        {errors.projectDescription && (
          <p
            id={`${idPrefix}-description-err`}
            className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
          >
            {errors.projectDescription}
          </p>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          Project Resource Links
        </p>

        <div className="mt-3 space-y-3">
          <div>
            <label
              htmlFor={`${idPrefix}-github`}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                GitHub Repository URL <span className="text-rose-600">*</span>
              </span>
            </label>
            <input
              id={`${idPrefix}-github`}
              type="url"
              value={values.githubUrl}
              onChange={(e) => onFieldChange('githubUrl', e.target.value)}
              aria-invalid={Boolean(errors.githubUrl)}
              aria-describedby={
                errors.githubUrl ? `${idPrefix}-github-err` : undefined
              }
              placeholder="https://github.com/username/repository"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.githubUrl && (
              <p
                id={`${idPrefix}-github-err`}
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.githubUrl}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}-drive`}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Google Drive Link <span className="text-rose-600">*</span>
              </span>
            </label>
            <input
              id={`${idPrefix}-drive`}
              type="url"
              value={values.driveUrl}
              onChange={(e) => onFieldChange('driveUrl', e.target.value)}
              aria-invalid={Boolean(errors.driveUrl)}
              aria-describedby={
                errors.driveUrl ? `${idPrefix}-drive-err` : undefined
              }
              placeholder="https://drive.google.com/drive/folders/..."
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.driveUrl && (
              <p
                id={`${idPrefix}-drive-err`}
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.driveUrl}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}-live`}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Live Project URL{' '}
                <span className="font-normal text-slate-500">(Optional)</span>
              </span>
            </label>
            <input
              id={`${idPrefix}-live`}
              type="url"
              value={values.liveUrl}
              onChange={(e) => onFieldChange('liveUrl', e.target.value)}
              aria-invalid={Boolean(errors.liveUrl)}
              aria-describedby={
                errors.liveUrl ? `${idPrefix}-live-err` : undefined
              }
              placeholder="https://your-project.vercel.app or netlify.app"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.liveUrl && (
              <p
                id={`${idPrefix}-live-err`}
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.liveUrl}
              </p>
            )}
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-notes`}
          className="block text-sm font-medium text-slate-800 dark:text-slate-200"
        >
          Additional Notes{' '}
          <span className="text-xs font-normal text-slate-500">(Optional)</span>
        </label>
        <textarea
          id={`${idPrefix}-notes`}
          rows={2}
          value={values.notes}
          onChange={(e) => onFieldChange('notes', e.target.value)}
          placeholder="Any test credentials, deployment notes, or supplementary instructions..."
          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>
    </div>
  );
}
