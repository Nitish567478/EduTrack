import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, Users } from 'lucide-react';
import Modal from '../common/Modal';
import StatusBadge from './StatusBadge';
import SubmissionDetailContent from './SubmissionDetailContent';
import SubmissionFormFields from './SubmissionFormFields';
import { validateSubmissionForm } from '../../utils/validators';

const EMPTY_FORM = {
  projectDescription: '',
  githubUrl: '',
  liveUrl: '',
  driveUrl: '',
  notes: '',
};

export default function GroupSubmissionModal({
  isOpen,
  onClose,
  leader,
  group,
  members = [],
  course,
  assignment,
  onSubmitGroup,
}) {
  const [step, setStep] = useState('form'); // 'form' | 'review'
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStep('form');
      setValues(EMPTY_FORM);
      setErrors({});
      setSubmitError('');
    }
  }, [isOpen, assignment?.id]);

  const handleClose = useCallback(() => {
    onClose?.();
  }, [onClose]);

  if (!assignment || !course || !group || !leader) return null;

  const leaderCode = leader.studentId || leader.id;

  const handleFieldChange = (field, nextValue) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    setSubmitError('');
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      if (
        field === 'githubUrl' ||
        field === 'liveUrl' ||
        field === 'driveUrl'
      ) {
        delete next.resourceLinks;
      }
      return next;
    });
  };

  const handleReview = (event) => {
    event.preventDefault();
    const validationErrors = validateSubmissionForm(values, 'group');
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setStep('review');
  };

  const handleConfirmSubmit = () => {
    const res = onSubmitGroup(assignment.id, values);
    if (!res?.ok) {
      if (res?.validationErrors) {
        setErrors(res.validationErrors);
        setStep('form');
      }
      setSubmitError(res?.error || 'Could not save group submission.');
      return;
    }
    handleClose();
  };

  const previewSubmission = {
    submissionId: 'Assigned for entire group on confirmation',
    courseId: course.id,
    assignmentId: assignment.id,
    groupId: group.id,
    groupName: group.name,
    leaderId: leader.id,
    leaderCode,
    leaderName: leader.name,
    leaderEmail: leader.email,
    members: members.map((m) => ({
      id: m.id,
      studentId: m.studentId || m.id,
      name: m.name,
      email: m.email,
    })),
    submissionType: 'group',
    projectDescription: values.projectDescription.trim(),
    githubUrl: values.githubUrl.trim(),
    liveUrl: values.liveUrl.trim(),
    driveUrl: values.driveUrl.trim(),
    notes: values.notes.trim(),
    status: 'pending review preview',
    submittedAt: new Date().toISOString(),
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={
        step === 'review'
          ? 'Review Group Submission'
          : 'Submit Group Assignment'
      }
      description={
        step === 'review'
          ? 'Verify group details, member roster, and links before submitting for your team.'
          : 'One shared submission will be recorded for every member of your group.'
      }
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        {/* Visual Distinction Banner: Group */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2.5 text-xs font-semibold text-violet-800 dark:border-violet-800/70 dark:bg-violet-950/60 dark:text-violet-300">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Group Submission Workflow — {group.name} ({assignment.title})
            </span>
          </div>
          <StatusBadge status="leader" />
        </div>

        {step === 'form' ? (
          <form onSubmit={handleReview} className="space-y-5" noValidate>
            {/* Auto-populated Group & Roster Details */}
            <section className="rounded-xl border border-violet-200/80 bg-violet-50/40 p-4 dark:border-violet-900/60 dark:bg-violet-950/20">
              <p className="text-xs font-semibold tracking-wider text-violet-700 uppercase dark:text-violet-300">
                Auto-Populated Group &amp; Course Details
              </p>

              <dl className="mt-2.5 grid gap-2.5 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">
                    Group Name
                  </dt>
                  <dd className="font-semibold text-slate-900 dark:text-slate-100">
                    {group.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">
                    Group ID
                  </dt>
                  <dd className="font-mono font-medium text-slate-900 dark:text-slate-100">
                    {group.id}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">
                    Group Leader Name
                  </dt>
                  <dd className="font-semibold text-slate-900 dark:text-slate-100">
                    {leader.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">
                    Group Leader Email
                  </dt>
                  <dd className="text-slate-800 dark:text-slate-200">
                    {leader.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Course</dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100">
                    {course.name} ({course.code} ·{' '}
                    <span className="font-mono">{course.id}</span>)
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">
                    Assignment
                  </dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100">
                    {assignment.title} (
                    <span className="font-mono">{assignment.id}</span>)
                  </dd>
                </div>
              </dl>

              <div className="mt-3 border-t border-violet-200/70 pt-3 dark:border-violet-800/60">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Group Members ({members.length})
                </p>
                <ul className="mt-1.5 space-y-1">
                  {members.map((member) => (
                    <li
                      key={member.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-1.5 text-xs dark:bg-slate-900"
                    >
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {member.name}
                        {member.id === leader.id ? ' (Leader)' : ''}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {member.email}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <SubmissionFormFields
              idPrefix="grp-sub"
              submissionType="group"
              values={values}
              errors={errors}
              onFieldChange={handleFieldChange}
            />

            {submitError && (
              <p
                role="alert"
                className="text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {submitError}
              </p>
            )}

            <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end dark:border-slate-800">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-700"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>Review Submission</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-5">
            <SubmissionDetailContent
              submission={previewSubmission}
              course={course}
              assignment={assignment}
              showCopyButton={false}
            />

            {submitError && (
              <p
                role="alert"
                className="text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {submitError}
              </p>
            )}

            <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
              <button
                type="button"
                onClick={() => setStep('form')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Edit</span>
              </button>

              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSubmit}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Confirm and Submit</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
