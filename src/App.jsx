import React, { useEffect, useState } from 'react';
import './App.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const loadTasks = async () => {
    try {
      const res = await fetch(`${API}/api/tasks`);
      setTasks(await res.json());
    } catch {
      console.error('Cannot connect to API');
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await fetch(`${API}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description })
    });
    setTitle('');
    setDescription('');
    loadTasks();
  };

  const updateTask = async (task) => {
    await fetch(`${API}/api/tasks/${task.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !task.completed })
    });
    loadTasks();
  };

  const deleteTask = async (id) => {
    await fetch(`${API}/api/tasks/${id}`, { method: 'DELETE' });
    loadTasks();
  };

  return (
    <main className="container">
      <h1>TaskHub</h1>
      <p>Manage your daily tasks</p>
      <form onSubmit={addTask}>
        <input placeholder="Task title" value={title} onChange={e => setTitle(e.target.value)} required />
        <input placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} />
        <button>Add Task</button>
      </form>
      <section>
        {tasks.map(task => (
          <article key={task.id}>
            <span>{task.completed ? '✓ ' : ''}{task.title}</span>
            <p>{task.description}</p>
            <button onClick={() => updateTask(task)}>Complete</button>
            <button onClick={() => deleteTask(task.id)}>Delete</button>
          </article>
        ))}
      </section>
    </main>
  );
}

export default App;
