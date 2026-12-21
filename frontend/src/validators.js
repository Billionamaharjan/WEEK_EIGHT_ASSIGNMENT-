export function validateTask({ title, description, dueDate }) {
  const errors = {};
  if (!title.trim()) errors.title = 'Title is required';
  else if (title.trim().length > 100) errors.title = 'Title must be 100 characters or fewer';
  if (description.trim().length > 500) errors.description = 'Description must be 500 characters or fewer';
  if (dueDate && Number.isNaN(Date.parse(dueDate))) errors.dueDate = 'Enter a valid date';
  return errors;
}

export function validateAuth({ email, password }, { strict }) {
  const errors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Enter a valid email address';
  if (!password) errors.password = 'Password is required';
  else if (strict && password.length < 8) errors.password = 'Use at least 8 characters';
  return errors;
}

export const toDateInput = (iso) => (iso ? iso.slice(0, 10) : '');

export const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString(undefined, { timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric' })
    : 'No due date';

export const isOverdue = (task) =>
  Boolean(task.dueDate) && !task.isCompleted && toDateInput(task.dueDate) < new Date().toLocaleDateString('en-CA');
