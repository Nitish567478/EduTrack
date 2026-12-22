import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, User } from 'lucide-react';
import Modal from '../common/Modal';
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

export default function IndividualSubmissionModal({
  isOpen,
  onClose,
  student,
  course,
  assignment,
  onSubmitIndividual,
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

  if (!assignment || !course || !student) return null;

  const studentCode = student.studentId || student.id;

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
    const validationErrors = validateSubmissionForm(values, 'individual');
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setStep('review');
  };

  const handleConfirmSubmit = () => {
    const res = onSubmitIndividual(assignment.id, values);
    if (!res?.ok) {
      if (res?.validationErrors) {
        setErrors(res.validationErrors);
        setStep('form');
      }
      setSubmitError(res?.error || 'Could not save submission.');
      return;
    }
    handleClose();
  };

  const previewSubmission = {
    submissionId: 'Assigned automatically on confirmation',
    courseId: course.id,
    assignmentId: assignment.id,
    studentId: student.id,
    studentCode,
    studentName: student.name,
    studentEmail: student.email,
    submissionType: 'individual',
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
          ? 'Review Individual Submission'
          : 'Submit Individual Assignment'
      }
      description={
        step === 'review'
          ? 'Verify your profile, links, and project summary before confirming.'
          : 'Complete required project details, GitHub URL, and Google Drive link.'
      }
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        {/* Visual Distinction Banner: Individual */}
        <div className="flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs font-semibold text-sky-800 dark:border-sky-800/70 dark:bg-sky-950/60 dark:text-sky-300">
          <User className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Individual Submission Workflow — {assignment.title}</span>
        </div>

        {step === 'form' ? (
          <form onSubmit={handleReview} className="space-y-5" noValidate>
            {/* Auto-populated Student & Assignment Details */}
            <section className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50">
              <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Auto-Populated Student &amp; Assignment Details
              </p>
              <dl className="mt-2.5 grid gap-2.5 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">
                    Student Name
                  </dt>
                  <dd className="font-semibold text-slate-900 dark:text-slate-100">
                    {student.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">
                    Student Email
                  </dt>
                  <dd className="font-medium text-slate-800 dark:text-slate-200">
                    {student.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">
                    Student ID
                  </dt>
                  <dd className="font-mono font-medium text-slate-900 dark:text-slate-100">
                    {studentCode}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">
                    Submission ID
                  </dt>
                  <dd className="font-medium text-slate-600 italic dark:text-slate-300">
                    Auto-generated on confirmation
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
            </section>

            <SubmissionFormFields
              idPrefix="ind-sub"
              submissionType="individual"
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
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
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
