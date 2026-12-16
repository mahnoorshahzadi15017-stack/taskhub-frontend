import React, { useEffect, useState } from 'react';
import './App.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingTask, setEditingTask] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const loadTasks = async () => {
    try {
      const res = await fetch(`${API}/api/tasks`);
      if (!res.ok) throw new Error('Could not load tasks');
      setTasks(await res.json());
      setError('');
    } catch {
      setError('Unable to connect to the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const res = await fetch(`${API}/api/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), description: description.trim() })
      });
      if (!res.ok) throw new Error();
      setTitle('');
      setDescription('');
      await loadTasks();
    } catch {
      setError('Task could not be added. Check your server connection.');
    }
  };

  const updateTask = async (task) => {
    try {
      const res = await fetch(`${API}/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !task.completed })
      });
      if (!res.ok) throw new Error();
      await loadTasks();
    } catch {
      setError('Could not update this task.');
    }
  };

  const startEdit = (task) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setError('');
  };

  const cancelEdit = () => {
    setEditingTask(null);
    setEditTitle('');
    setEditDescription('');
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    if (!editTitle.trim()) return;

    try {
      const res = await fetch(`${API}/api/tasks/${editingTask.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle.trim(),
          description: editDescription.trim()
        })
      });
      if (!res.ok) throw new Error();
      cancelEdit();
      await loadTasks();
    } catch {
      setError('Could not save task changes.');
    }
  };

  const deleteTask = async (id) => {
    try {
      const res = await fetch(`${API}/api/tasks/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      await loadTasks();
    } catch {
      setError('Could not delete this task.');
    }
  };

  const completed = tasks.filter(task => task.completed).length;
  const pending = tasks.length - completed;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-icon">T</span> TaskHub</div>
        <p className="side-label">WORKSPACE</p>
        <div className="nav-item active">▦ <span>My Tasks</span></div>
        <div className="nav-item">◷ <span>Overview</span></div>
        <div className="sidebar-bottom">
          <div className="profile-avatar">M</div>
          <div><strong>My Workspace</strong><small>Personal account</small></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>Workspace / <strong>My Tasks</strong></span>
          <span className="online-status"><i></i> Task Manager</span>
        </header>

        <section className="welcome">
          <div>
            <p className="eyebrow">YOUR PRODUCTIVITY SPACE</p>
            <h1>Stay focused. Get things done.</h1>
            <p className="welcome-text">Organize your work and make every day productive.</p>
          </div>
          <div className="welcome-mark">✓</div>
        </section>

        <section className="stats-grid">
          <div className="stat-card"><span className="stat-icon purple">▤</span><p>Total tasks</p><h2>{tasks.length}</h2></div>
          <div className="stat-card"><span className="stat-icon orange">◷</span><p>Pending</p><h2>{pending}</h2></div>
          <div className="stat-card"><span className="stat-icon green">✓</span><p>Completed</p><h2>{completed}</h2></div>
        </section>

        <section className="content-grid">
          <div className="panel task-panel">
            <div className="panel-heading">
              <div><p className="eyebrow">YOUR WORK</p><h2>Task list</h2></div>
              <span className="task-count">{tasks.length} tasks</span>
            </div>

            {error && <div className="error-message">{error}</div>}

            {loading ? <div className="empty-state">Loading your tasks...</div> :
              tasks.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">✓</div>
                  <h3>No tasks yet</h3>
                  <p>Add your first task to get started.</p>
                </div>
              ) : (
                <div className="task-list">
                  {tasks.map(task => (
                    <article className={`task-row ${task.completed ? 'is-complete' : ''}`} key={task.id}>
                      <button className={`check-button ${task.completed ? 'checked' : ''}`} onClick={() => updateTask(task)} aria-label="Toggle completion">
                        {task.completed ? '✓' : ''}
                      </button>
                      <div className="task-details">
                        <strong>{task.title}</strong>
                        {task.description && <p>{task.description}</p>}
                        <span className={`task-status ${task.completed ? 'done' : 'waiting'}`}>
                          {task.completed ? 'Completed' : 'In progress'}
                        </span>
                      </div>
                      <button className="edit-button" onClick={() => startEdit(task)}>Edit</button>
                      <button className="delete-button" onClick={() => deleteTask(task.id)} aria-label="Delete task">Delete</button>
                    </article>
                  ))}
                </div>
              )}
          </div>

          {editingTask ? (
            <div className="panel add-panel">
              <p className="eyebrow">UPDATE YOUR WORK</p>
              <h2>Edit task</h2>
              <p className="form-intro">Change your task details below.</p>
              <form onSubmit={saveEdit}>
                <label>Task title</label>
                <input value={editTitle} onChange={e => setEditTitle(e.target.value)} required />
                <label>Description <span>(optional)</span></label>
                <textarea value={editDescription} onChange={e => setEditDescription(e.target.value)} rows="4" />
                <button className="submit-button" type="submit">Save changes</button>
                <button className="delete-button" type="button" onClick={cancelEdit}>Cancel</button>
              </form>
            </div>
          ) : (
          <div className="panel add-panel">
            <p className="eyebrow">GET STARTED</p>
            <h2>Create a task</h2>
            <p className="form-intro">Add something you want to accomplish.</p>
            <form onSubmit={addTask}>
              <label>Task title</label>
              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Complete project report" required />
              <label>Description <span>(optional)</span></label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Add a few details..." rows="4" />
              <button className="submit-button" type="submit">+ Add task</button>
            </form>
          </div>
          )}
        </section>
        <footer>TaskHub <span>•</span> Keep moving forward.</footer>
      </main>
    </div>
  );
}

export default App;
