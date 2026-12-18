/**
 * Returns today's local calendar date formatted as YYYY-MM-DD.
 */
export function getLocalTodayIso(referenceDate = new Date()) {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const day = String(referenceDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formats a YYYY-MM-DD date string in the user's local locale without timezone drift.
 */
export function formatLocalDate(dateString) {
  if (!dateString || typeof dateString !== 'string') {
    return 'No due date';
  }
  const parts = dateString.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return dateString;
  }
  const [year, month, day] = parts;
  const localDate = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(localDate);
}

/**
 * Formats an ISO timestamp into a readable local date & time string.
 */
export function formatTimestamp(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/**
 * Checks whether a YYYY-MM-DD due date is strictly before today's local date.
 */
export function isPastDueDate(dueDate, referenceDate = new Date()) {
  if (!dueDate || typeof dueDate !== 'string') return false;
  const todayIso = getLocalTodayIso(referenceDate);
  return dueDate < todayIso;
}
