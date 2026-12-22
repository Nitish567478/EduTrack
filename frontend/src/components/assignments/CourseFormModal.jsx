import { useCallback, useEffect, useState } from 'react';
import { Hash, UsersRound } from 'lucide-react';
import Modal from '../common/Modal';
import {
  generateUniqueCourseCode,
  getCourseMaxGroupMembers,
} from '../../utils/idGenerators';
import { validateCourseForm } from '../../utils/validators';

export default function CourseFormModal({
  isOpen,
  onClose,
  editingCourse = null,
  existingCourses = [],
  onSaveCourse,
}) {
  const isEditing = Boolean(editingCourse);

  const [values, setValues] = useState({
    name: '',
    semester: 'Fall 2026',
    description: '',
    maxGroupMembers: '5',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingCourse) {
      setValues({
        name: editingCourse.name || '',
        semester: editingCourse.semester || 'Fall 2026',
        description: editingCourse.description || '',
        maxGroupMembers: String(getCourseMaxGroupMembers(editingCourse)),
      });
    } else {
      setValues({
        name: '',
        semester: 'Fall 2026',
        description: '',
        maxGroupMembers: '5',
      });
    }
    setErrors({});
  }, [isOpen, editingCourse]);

  const handleClose = useCallback(() => {
    onClose?.();
  }, [onClose]);

  const handleFieldChange = (field, nextValue) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateCourseForm(
      values,
      existingCourses,
      editingCourse?.id || null
    );
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const res = onSaveCourse(values, editingCourse);
    if (res?.ok) {
      handleClose();
    }
  };

  const displayedCourseCode = isEditing
    ? editingCourse.code
    : generateUniqueCourseCode(existingCourses);

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditing ? 'Edit Course & Group Settings' : 'Create Course'}
      description={
        isEditing
          ? 'Update course metadata or adjust maximum group member capacity.'
          : 'Add a new course with an auto-generated Course Code and group size limit.'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Auto-Generated Course Code Indicator */}
        <div className="flex items-center justify-between gap-2 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3.5 py-2.5 text-xs dark:border-indigo-900/60 dark:bg-indigo-950/40">
          <div className="flex items-center gap-2 font-medium text-indigo-800 dark:text-indigo-300">
            <Hash className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {isEditing ? 'Course Code' : 'Course Code (Auto-Generated)'}
            </span>
          </div>
          <span className="rounded-md bg-white px-2 py-0.5 font-mono font-bold text-indigo-900 shadow-2xs dark:bg-slate-900 dark:text-indigo-200">
            {displayedCourseCode}
          </span>
        </div>

        <div>
          <label
            htmlFor="course-name"
            className="block text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            Course Name <span className="text-rose-600">*</span>
          </label>
          <input
            id="course-name"
            type="text"
            value={values.name}
            onChange={(e) => handleFieldChange('name', e.target.value)}
            placeholder="e.g., Full-Stack React Applications"
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {errors.name && (
            <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
              {errors.name}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="course-semester"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Semester <span className="text-rose-600">*</span>
            </label>
            <input
              id="course-semester"
              type="text"
              value={values.semester}
              onChange={(e) => handleFieldChange('semester', e.target.value)}
              placeholder="Fall 2026"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.semester && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.semester}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="course-max-group-members"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              <UsersRound
                className="h-4 w-4 text-slate-500"
                aria-hidden="true"
              />
              <span>
                Maximum Group Members <span className="text-rose-600">*</span>
              </span>
            </label>
            <input
              id="course-max-group-members"
              type="number"
              min={1}
              max={50}
              step={1}
              value={values.maxGroupMembers}
              onChange={(e) =>
                handleFieldChange('maxGroupMembers', e.target.value)
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.maxGroupMembers && (
              <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.maxGroupMembers}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="course-description"
            className="block text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            Description
          </label>
          <textarea
            id="course-description"
            rows={2}
            value={values.description}
            onChange={(e) => handleFieldChange('description', e.target.value)}
            placeholder="Short summary of course scope..."
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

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
            {isEditing ? 'Save Course Changes' : 'Create Course'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
