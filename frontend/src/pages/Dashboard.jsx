import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import Banners from '../components/Banner.jsx';
import Skeleton from '../components/Skeleton.jsx';
import TaskForm from '../components/TaskForm.jsx';
import TaskCard from '../components/TaskCard.jsx';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notices, setNotices] = useState([]);

  const dismiss = useCallback((id) => setNotices((n) => n.filter((x) => x.id !== id)), []);
  const notify = useCallback(
    (type, message) => {
      const id = crypto.randomUUID();
      setNotices((n) => [...n, { id, type, message }]);
      if (type === 'success') setTimeout(() => dismiss(id), 4000);
    },
    [dismiss]
  );

  useEffect(() => {
    let cancelled = false;
    api
      .listTasks()
      .then((data) => !cancelled && setTasks(data.tasks))
      .catch((err) => !cancelled && err.status !== 401 && notify('error', err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [notify]);

  // Each handler resolves to { ok, errors? } and only touches local state after the server confirms.
  async function createTask(payload) {
    try {
      const { task } = await api.createTask(payload);
      setTasks((t) => [task, ...t]);
      notify('success', 'Task added');
      return { ok: true };
    } catch (err) {
      if (err.status !== 401) notify('error', err.message);
      return { ok: false, errors: err.errors };
    }
  }

  async function updateTask(id, patch, successMessage) {
    try {
      const { task } = await api.updateTask(id, patch);
      setTasks((t) => t.map((x) => (x._id === id ? task : x)));
      notify('success', successMessage);
      return { ok: true };
    } catch (err) {
      if (err.status !== 401) notify('error', err.message);
      return { ok: false, errors: err.errors };
    }
  }

  async function deleteTask(id) {
    try {
      await api.deleteTask(id); // resolves only on a 2xx response
      setTasks((t) => t.filter((x) => x._id !== id)); // never optimistic
      notify('success', 'Task deleted');
      return true;
    } catch (err) {
      if (err.status !== 401) notify('error', err.message);
      return false;
    }
  }

  const open = tasks.filter((t) => !t.isCompleted).length;

  return (
    <>
      <header className="topbar">
        <strong>Taskboard</strong>
        <div className="topbar-right">
          <span>{user?.name || user?.email}</span>
          <button className="btn" onClick={logout}>Log out</button>
        </div>
      </header>
      <Banners notices={notices} onDismiss={dismiss} />
      <main className="dash">
        <aside>
          <TaskForm onCreate={createTask} />
        </aside>
        <section aria-labelledby="tasks-h">
          <h2 id="tasks-h">Your tasks {!loading && <small>{open} open of {tasks.length}</small>}</h2>
          {loading ? (
            <Skeleton />
          ) : tasks.length === 0 ? (
            <p className="empty">No tasks yet. Add your first one with the form.</p>
          ) : (
            <ul className="grid">
              {tasks.map((t) => (
                <TaskCard key={t._id} task={t} onUpdate={updateTask} onDelete={deleteTask} />
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
