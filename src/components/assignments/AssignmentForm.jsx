import { useEffect, useState } from 'react';
import { validateAssignmentForm } from '../../utils/validators';
import Modal from '../common/Modal';

export default function AssignmentForm({
  isOpen,
  onClose,
  onSubmit,
  initialAssignment,
  students,
}) {
  const isEditing = Boolean(initialAssignment);
  const allStudentIds = students.map((s) => s.id);

  const buildInitialState = () => {
    if (!initialAssignment) {
      return {
        title: '',
        description: '',
        dueDate: '',
        driveUrl: '',
        audienceType: 'all',
        selectedStudentIds: allStudentIds,
      };
    }

    const assigned = initialAssignment.assignedStudentIds || [];
    const isAllStudents =
      allStudentIds.length > 0 &&
      allStudentIds.every((id) => assigned.includes(id));

    return {
      title: initialAssignment.title || '',
      description: initialAssignment.description || '',
      dueDate: initialAssignment.dueDate || '',
      driveUrl: initialAssignment.driveUrl || '',
      audienceType: isAllStudents ? 'all' : 'selected',
      selectedStudentIds: [...assigned],
    };
  };

  const [values, setValues] = useState(buildInitialState);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setValues(buildInitialState());
      setErrors({});
      setIsSaving(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialAssignment]);

  const handleFieldChange = (field, nextValue) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  };

  const handleToggleStudent = (studentId) => {
    setValues((prev) => {
      const exists = prev.selectedStudentIds.includes(studentId);
      const nextIds = exists
        ? prev.selectedStudentIds.filter((id) => id !== studentId)
        : [...prev.selectedStudentIds, studentId];
      return { ...prev, selectedStudentIds: nextIds };
    });
    setErrors((prev) => {
      if (!prev.selectedStudentIds) return prev;
      const copy = { ...prev };
      delete copy.selectedStudentIds;
      return copy;
    });
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateAssignmentForm(values, allStudentIds);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSaving(true);
    const result = onSubmit(values);
    setIsSaving(false);

    if (result && !result.ok) {
      setErrors({ form: result.error || 'Could not save assignment.' });
      return;
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Assignment' : 'Create Assignment'}
      description={
        isEditing
          ? 'Update assignment details or adjust the student audience. Existing submission statuses for retained students are preserved.'
          : 'Create a new assignment and assign it to all students or a selected subset.'
      }
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
        {errors.form && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300"
          >
            {errors.form}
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
            aria-describedby={errors.title ? 'assignment-title-error' : undefined}
            placeholder="e.g., Responsive Portfolio Layout"
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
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
            Description <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="assignment-description"
            rows={3}
            value={values.description}
            onChange={(e) => handleFieldChange('description', e.target.value)}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? 'assignment-description-error' : undefined
            }
            placeholder="Provide clear instructions and expectations for students..."
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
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
              htmlFor="assignment-due-date"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Due Date <span className="text-rose-600">*</span>
            </label>
            <input
              id="assignment-due-date"
              type="date"
              value={values.dueDate}
              onChange={(e) => handleFieldChange('dueDate', e.target.value)}
              aria-invalid={Boolean(errors.dueDate)}
              aria-describedby={
                errors.dueDate ? 'assignment-due-date-error' : undefined
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.dueDate && (
              <p
                id="assignment-due-date-error"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.dueDate}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="assignment-drive-url"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              External Drive URL <span className="text-rose-600">*</span>
            </label>
            <input
              id="assignment-drive-url"
              type="url"
              value={values.driveUrl}
              onChange={(e) => handleFieldChange('driveUrl', e.target.value)}
              aria-invalid={Boolean(errors.driveUrl)}
              aria-describedby={
                errors.driveUrl ? 'assignment-drive-url-error' : undefined
              }
              placeholder="https://drive.google.com/..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.driveUrl && (
              <p
                id="assignment-drive-url-error"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {errors.driveUrl}
              </p>
            )}
          </div>
        </div>

        <fieldset className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <legend className="px-1 text-sm font-medium text-slate-800 dark:text-slate-200">
            Assignment Audience <span className="text-rose-600">*</span>
          </legend>

          <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
            <label
              className={`flex cursor-pointer items-center gap-2.5 rounded-lg border p-3 text-sm transition ${
                values.audienceType === 'all'
                  ? 'border-indigo-600 bg-indigo-50/70 font-medium text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-200'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/50'
              }`}
            >
              <input
                type="radio"
                name="audienceType"
                value="all"
                checked={values.audienceType === 'all'}
                onChange={() => handleFieldChange('audienceType', 'all')}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
              />
              <span>All Students ({students.length})</span>
            </label>

            <label
              className={`flex cursor-pointer items-center gap-2.5 rounded-lg border p-3 text-sm transition ${
                values.audienceType === 'selected'
                  ? 'border-indigo-600 bg-indigo-50/70 font-medium text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-200'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/50'
              }`}
            >
              <input
                type="radio"
                name="audienceType"
                value="selected"
                checked={values.audienceType === 'selected'}
                onChange={() =>
                  setValues((prev) => ({
                    ...prev,
                    audienceType: 'selected',
                  }))
                }
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
              />
              <span>Selected Students</span>
            </label>
          </div>

          {values.audienceType === 'selected' && (
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Select one or more students
                </span>
                <div className="flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      handleFieldChange('selectedStudentIds', allStudentIds)
                    }
                    className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    Select all
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFieldChange('selectedStudentIds', [])}
                    className="font-medium text-slate-600 hover:underline dark:text-slate-400"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {students.map((student) => {
                  const checked = values.selectedStudentIds.includes(student.id);
                  return (
                    <label
                      key={student.id}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs transition ${
                        checked
                          ? 'border-indigo-300 bg-indigo-50/50 dark:border-indigo-800 dark:bg-indigo-950/30'
                          : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleStudent(student.id)}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-800 dark:text-slate-200">
                          {student.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {student.email}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>

              {errors.selectedStudentIds && (
                <p
                  role="alert"
                  className="text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  {errors.selectedStudentIds}
                </p>
              )}
            </div>
          )}
        </fieldset>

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
            disabled={isSaving}
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus:ring-offset-slate-900"
          >
            {isSaving
              ? 'Saving...'
              : isEditing
                ? 'Save Changes'
                : 'Create Assignment'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
