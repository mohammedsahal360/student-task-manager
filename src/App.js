import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");

  // Fetch tasks on mount
  useEffect(() => {
    fetch("http://localhost:5001/api/tasks")
      .then(res => res.json())
      .then(data => setTasks(data));
  }, []);

  // Add task
  const addTask = async () => {
    if (!title.trim() || !dueDate) return;
    const res = await fetch("http://localhost:5001/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, dueDate })
    });
    const newTask = await res.json();
    setTasks(prev => [...prev, newTask]);
    setTitle("");
    setDueDate("");
  };

  // Delete task
  const deleteTask = async (id) => {
    await fetch(`http://localhost:5001/api/tasks/${id}`, { method: "DELETE" });
    setTasks(prev => prev.filter(t => t._id !== id));
  };

  // Toggle status
  const toggleStatus = async (task) => {
    const updatedStatus = task.status === "Pending" ? "Completed" : "Pending";
    const res = await fetch(`http://localhost:5001/api/tasks/${task._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: updatedStatus })
    });
    const updated = await res.json();
    setTasks(prev => prev.map(t => (t._id === task._id ? updated : t)));
  };

  // Progress calculation
  const completedCount = tasks.filter(t => t.status === "Completed").length;
  const totalCount = tasks.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  // Check if overdue
  const isOverdue = (date) => {
    const today = new Date();
    const taskDate = new Date(date);
    return taskDate < today && taskDate.toDateString() !== today.toDateString();
  };

  return (
    <div className="app-container">
      <h1>📝 Student Task Manager</h1>

      {/* Progress bar */}
      <div className="progress-bar">
        <div className="progress" style={{ width: `${progress}%` }}></div>
      </div>
      <p className="progress-text">
        {completedCount}/{totalCount} tasks completed
      </p>

      {/* Add task */}
      <div className="input-box">
        <input
          type="text"
          placeholder="Enter task title"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <input
          type="date"
          value={dueDate}
          onChange={e => setDueDate(e.target.value)}
          className="date-input"
        />
        <button onClick={addTask}>➕ Add</button>
      </div>

      {/* Task list */}
      <ul className="task-list">
        {tasks.map(task => (
          <li
            key={task._id}
            className={`task-item ${task.status === "Completed" ? "completed" : ""}`}
          >
            <div className="task-left">
              <input
                type="checkbox"
                checked={task.status === "Completed"}
                onChange={() => toggleStatus(task)}
              />
              <div className="task-text">
                <span>{task.title}</span>
                <p
                  className={`due-date ${
                    isOverdue(task.dueDate) && task.status !== "Completed" ? "overdue" : ""
                  }`}
                >
                  📅 {new Date(task.dueDate).toLocaleDateString()}
                </p>
              </div>
            </div>
            <button onClick={() => deleteTask(task._id)} className="delete-btn">
              ❌
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
