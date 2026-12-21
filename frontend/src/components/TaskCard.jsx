import { useState } from 'react';
import { formatDate, isOverdue, toDateInput, validateTask } from '../validators.js';

export default function TaskCard({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({ title: '', description: '', dueDate: '' });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function startEdit() {
    setForm({ title: task.title, description: task.description || '', dueDate: toDateInput(task.dueDate) });
    setErrors({});
    setEditing(true);
  }

  async function save(e) {
    e.preventDefault();
    const found = validateTask(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setPending(true);
    const result = await onUpdate(task._id, { title: form.title.trim(), description: form.description.trim(), dueDate: form.dueDate || null }, 'Task updated');
    setPending(false);
    if (result.ok) setEditing(false);
    else if (result.errors) setErrors(result.errors);
  }

  async function toggle() {
    setPending(true);
    await onUpdate(task._id, { isCompleted: !task.isCompleted }, task.isCompleted ? 'Marked as open' : 'Marked as done');
    setPending(false);
  }

  async function remove() {
    setPending(true);
    const ok = await onDelete(task._id);
    if (!ok) setPending(false); // on success the card unmounts
  }

  if (editing) {
    return (
      <li className="card">
        <form onSubmit={save} noValidate>
          <div className="field">
            <label htmlFor={`t-${task._id}`}>Title</label>
            <input id={`t-${task._id}`} value={form.title} onChange={set('title')} maxLength={100} aria-invalid={Boolean(errors.title)} />
            <p className="field-error">{errors.title}</p>
          </div>
          <div className="field">
            <label htmlFor={`d-${task._id}`}>Description</label>
            <textarea id={`d-${task._id}`} rows={3} value={form.description} onChange={set('description')} maxLength={500} aria-invalid={Boolean(errors.description)} />
            <p className="field-error">{errors.description}</p>
          </div>
          <div className="field">
            <label htmlFor={`due-${task._id}`}>Due date</label>
            <input id={`due-${task._id}`} type="date" value={form.dueDate} onChange={set('dueDate')} aria-invalid={Boolean(errors.dueDate)} />
            <p className="field-error">{errors.dueDate}</p>
          </div>
          <div className="actions">
            <button className="btn btn-primary" disabled={pending}>{pending ? 'Saving…' : 'Save changes'}</button>
            <button type="button" className="btn" onClick={() => setEditing(false)} disabled={pending}>Cancel</button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={`card ${task.isCompleted ? 'done' : ''}`}>
      <div className="card-head">
        <label className="check">
          <input type="checkbox" checked={task.isCompleted} onChange={toggle} disabled={pending} />
          <span className="sr-only">{task.isCompleted ? 'Mark as open' : 'Mark as done'}: {task.title}</span>
        </label>
        <h3>{task.title}</h3>
      </div>
      {task.description && <p className="desc">{task.description}</p>}
      <p className={`due ${isOverdue(task) ? 'overdue' : ''}`}>
        {task.dueDate ? `Due ${formatDate(task.dueDate)}` : 'No due date'}
        {isOverdue(task) && ' (overdue)'}
      </p>
      <div className="actions">
        <button className="btn" onClick={startEdit} disabled={pending}>Edit</button>
        <button className="btn btn-danger" onClick={remove} disabled={pending}>{pending ? 'Working…' : 'Delete'}</button>
      </div>
    </li>
  );
}
