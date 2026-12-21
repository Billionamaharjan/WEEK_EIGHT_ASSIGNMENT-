import { useState } from 'react';
import { validateTask } from '../validators.js';

export default function TaskForm({ onCreate }) {
  const [form, setForm] = useState({ title: '', description: '', dueDate: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    const found = validateTask(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    const result = await onCreate({ title: form.title.trim(), description: form.description.trim(), dueDate: form.dueDate || null });
    setSaving(false);
    if (result.ok) setForm({ title: '', description: '', dueDate: '' });
    else if (result.errors) setErrors(result.errors);
  }

  return (
    <form className="panel" onSubmit={submit} noValidate>
      <h2>New task</h2>
      <div className="field">
        <label htmlFor="new-title">Title</label>
        <input id="new-title" value={form.title} onChange={set('title')} maxLength={100} aria-invalid={Boolean(errors.title)} aria-describedby="new-title-err" />
        <p id="new-title-err" className="field-error">{errors.title}</p>
      </div>
      <div className="field">
        <label htmlFor="new-desc">Description</label>
        <textarea id="new-desc" rows={3} value={form.description} onChange={set('description')} maxLength={500} aria-invalid={Boolean(errors.description)} aria-describedby="new-desc-err" />
        <p id="new-desc-err" className="field-error">{errors.description}</p>
      </div>
      <div className="field">
        <label htmlFor="new-due">Due date</label>
        <input id="new-due" type="date" value={form.dueDate} onChange={set('dueDate')} aria-invalid={Boolean(errors.dueDate)} aria-describedby="new-due-err" />
        <p id="new-due-err" className="field-error">{errors.dueDate}</p>
      </div>
      <button className="btn btn-primary" disabled={saving}>{saving ? 'Adding…' : 'Add task'}</button>
    </form>
  );
}
