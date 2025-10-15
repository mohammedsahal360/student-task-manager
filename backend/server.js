const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Schema
const TaskSchema = new mongoose.Schema({
  title: String,
  description: String,
  dueDate: String,
  status: { type: String, default: 'Pending' }
});

const Task = mongoose.model('Task', TaskSchema);

// Routes
// Get all tasks
app.get('/api/tasks', async (req, res) => {
  const tasks = await Task.find();
  res.json(tasks);
});

// Create a task
app.post('/api/tasks', async (req, res) => {
  const { title, description, dueDate } = req.body;
  const newTask = new Task({ title, description, dueDate });
  const savedTask = await newTask.save();
  res.json(savedTask);
});

// Update a task
app.put('/api/tasks/:id', async (req, res) => {
  const updated = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(updated);
});

// Delete a task
app.delete('/api/tasks/:id', async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

// Start Server
mongoose.connect('mongodb://127.0.0.1:27017/studenttask')
  .then(() => {
    app.listen(5001, () => console.log(`✅ Backend running on http://localhost:5001`));
  })
  .catch(err => console.error('❌ MongoDB connection error:', err));
