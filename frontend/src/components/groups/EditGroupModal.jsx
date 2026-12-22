import { useCallback, useEffect, useState } from 'react';
import Modal from '../common/Modal';
import { validateGroupForm } from '../../utils/validators';

export default function EditGroupModal({
  isOpen,
  onClose,
  group,
  courseGroups = [],
  courseAssignments = [],
  onSaveGroup,
}) {
  const [values, setValues] = useState({
    name: '',
    description: '',
    assignmentId: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!isOpen || !group) return;
    setValues({
      name: group.name || '',
      description: group.description || '',
      assignmentId: group.assignmentId || '',
    });
    setErrors({});
    setSubmitError('');
  }, [isOpen, group]);

  const handleClose = useCallback(() => {
    onClose?.();
  }, [onClose]);

  if (!group) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateGroupForm(
      values,
      courseGroups,
      group.id
    );
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const res = onSaveGroup(group.id, values);
    if (!res?.ok) {
      setSubmitError(res?.error || 'Could not update group.');
      return;
    }
    handleClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Edit Group"
      description="Update your group name, project focus description, or selected course assignment."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="edit-group-name"
            className="block text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            Group Name <span className="text-rose-600">*</span>
          </label>
          <input
            id="edit-group-name"
            type="text"
            value={values.name}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, name: e.target.value }));
              setErrors((prev) => ({ ...prev, name: undefined }));
              setSubmitError('');
            }}
            aria-invalid={Boolean(errors.name)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {errors.name && (
            <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="edit-group-assignment"
            className="block text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            Working Assignment
          </label>
          <select
            id="edit-group-assignment"
            value={values.assignmentId}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, assignmentId: e.target.value }))
            }
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">General course project</option>
            {courseAssignments.map((assignment) => (
              <option key={assignment.id} value={assignment.id}>
                {assignment.title} ({assignment.submissionType})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="edit-group-description"
            className="block text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            Group Description
          </label>
          <textarea
            id="edit-group-description"
            rows={3}
            value={values.description}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, description: e.target.value }))
            }
            placeholder="Describe what your team is building and role breakdown..."
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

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
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Save Group Changes
          </button>
        </div>
      </form>
    </Modal>
  );
}
