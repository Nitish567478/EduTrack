import { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, User, Users } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState';
import { useApp } from '../../context/AppContext';
import { validateAssignmentForm } from '../../utils/validators';

export default function ProfessorAssignmentFormPage() {
  const { courseId, assignmentId } = useParams();
  const navigate = useNavigate();
  const {
    activeUser,
    courses,
    assignments,
    createAssignment,
    updateAssignment,
  } = useApp();

  const isEditing = Boolean(assignmentId);
  const existingAssignment = isEditing
    ? assignments.find((a) => a.id === assignmentId)
    : null;
  const resolvedCourseId = isEditing ? existingAssignment?.courseId : courseId;
  const course = courses.find((c) => c.id === resolvedCourseId);

  const [values, setValues] = useState({
    title: '',
    description: '',
    deadline: '',
    oneDriveLink: '',
    submissionType: 'individual',
    status: 'published',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (isEditing && existingAssignment) {
      setValues({
        title: existingAssignment.title || '',
        description: existingAssignment.description || '',
        deadline: existingAssignment.deadline || '',
        oneDriveLink: existingAssignment.oneDriveLink || '',
        submissionType: existingAssignment.submissionType || 'individual',
        status: existingAssignment.status || 'published',
      });
    }
  }, [isEditing, existingAssignment]);

  if (
    !course ||
    course.professorId !== activeUser.id ||
    (isEditing && !existingAssignment)
  ) {
    return (
      <EmptyState
        icon={BookOpen}
        title={isEditing ? 'Assignment not found' : 'Course not found'}
        description="You do not have access to this assignment or course."
        actionLabel="Back to Professor Dashboard"
        onAction={() => navigate('/professor')}
      />
    );
  }

  const handleFieldChange = (field, nextValue) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    setSubmitError('');
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  };

  const submitWithStatus = (targetStatus) => {
    const payload = { ...values, status: targetStatus };
    const validationErrors = validateAssignmentForm(payload);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const res = isEditing
      ? updateAssignment(existingAssignment.id, payload)
      : createAssignment(course.id, payload);

    if (!res.ok) {
      setSubmitError(res.error || 'Could not save assignment.');
      return;
    }

    navigate(`/professor/courses/${course.id}/assignments`, { replace: true });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submitWithStatus('published');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to={`/professor/courses/${course.id}/assignments`}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to {course.code} Assignments</span>
        </Link>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
          {course.code} — {course.name}
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {isEditing ? 'Edit Assignment' : 'Create Assignment'}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {isEditing
            ? 'Update assignment details, deadline, OneDrive folder link, or submission type.'
            : 'Publish a new Individual or Group assignment for enrolled students.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          {submitError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300"
            >
              {submitError}
            </div>
          )}

          <div>
            <label
              htmlFor="assignment-title"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Assignment Title <span className="text-rose-600">*</span>
            </label>
            <input
              id="assignment-title"
              type="text"
              value={values.title}
              onChange={(e) => handleFieldChange('title', e.target.value)}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={
                errors.title ? 'assignment-title-error' : undefined
              }
              placeholder="e.g., Responsive Component Architecture"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.title && (
              <p
                id="assignment-title-error"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="assignment-description"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Instructions / Description{' '}
              <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="assignment-description"
              rows={4}
              value={values.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? 'assignment-description-error' : undefined
              }
              placeholder="Describe assignment deliverables, expectations, and OneDrive folder instructions..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.description && (
              <p
                id="assignment-description-error"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.description}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="assignment-deadline"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Deadline (Date &amp; Time){' '}
                <span className="text-rose-600">*</span>
              </label>
              <input
                id="assignment-deadline"
                type="datetime-local"
                value={values.deadline}
                onChange={(e) => handleFieldChange('deadline', e.target.value)}
                aria-invalid={Boolean(errors.deadline)}
                aria-describedby={
                  errors.deadline ? 'assignment-deadline-error' : undefined
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              {errors.deadline && (
                <p
                  id="assignment-deadline-error"
                  className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  {errors.deadline}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="assignment-onedrive"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Google Drive Assignment Link{' '}
                <span className="text-rose-600">*</span>
              </label>
              <input
                id="assignment-onedrive"
                type="url"
                value={values.oneDriveLink}
                onChange={(e) =>
                  handleFieldChange('oneDriveLink', e.target.value)
                }
                aria-invalid={Boolean(errors.oneDriveLink)}
                aria-describedby={
                  errors.oneDriveLink ? 'assignment-onedrive-error' : undefined
                }
                placeholder="https://drive.google.com/drive/folders/..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              {errors.oneDriveLink && (
                <p
                  id="assignment-onedrive-error"
                  className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  {errors.oneDriveLink}
                </p>
              )}
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-800 dark:text-slate-200">
              Submission Type <span className="text-rose-600">*</span>
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                  values.submissionType === 'individual'
                    ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600 dark:border-indigo-500 dark:bg-indigo-950/40 dark:ring-indigo-500'
                    : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60'
                }`}
              >
                <input
                  type="radio"
                  name="submissionType"
                  value="individual"
                  checked={values.submissionType === 'individual'}
                  onChange={() =>
                    handleFieldChange('submissionType', 'individual')
                  }
                  className="sr-only"
                />
                <User
                  className="mt-0.5 h-5 w-5 shrink-0 text-sky-600 dark:text-sky-400"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Individual
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Each enrolled student submits and acknowledges individually.
                  </p>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                  values.submissionType === 'group'
                    ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600 dark:border-indigo-500 dark:bg-indigo-950/40 dark:ring-indigo-500'
                    : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60'
                }`}
              >
                <input
                  type="radio"
                  name="submissionType"
                  value="group"
                  checked={values.submissionType === 'group'}
                  onChange={() => handleFieldChange('submissionType', 'group')}
                  className="sr-only"
                />
                <Users
                  className="mt-0.5 h-5 w-5 shrink-0 text-violet-600 dark:text-violet-400"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Group
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Group leader acknowledges once on behalf of all members.
                  </p>
                </div>
              </label>
            </div>
            {errors.submissionType && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.submissionType}
              </p>
            )}
          </fieldset>

          <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end dark:border-slate-800">
            <Link
              to={`/professor/courses/${course.id}/assignments`}
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Cancel
            </Link>
            <button
              type="button"
              onClick={() => submitWithStatus('draft')}
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              Save as Draft
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {isEditing ? 'Save & Publish' : 'Publish Assignment'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
