const Task = require('../models/taskModel');

const getAllTasks = async (req, res) => {
  try {
    const tasks = await Task.getAll();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createTask = async (req, res) => {
  const { title, due_date, priority } = req.body;
  if (!title || !due_date) return res.status(400).json({ error: 'Title ja due_date on kohustuslikud' });

  try {
    const newTask = await Task.create(title, due_date, priority);
    res.status(201).json(newTask);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const updateTask = async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  try {
    const success = await Task.update(id, updates);
    if (success) res.json({ message: 'Task updated successfully' });
    else res.status(404).json({ error: 'Task not found' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const deleteTask = async (req, res) => {
  const { id } = req.params;
  try {
    const success = await Task.delete(id);
    if (success) res.json({ message: 'Task deleted successfully' });
    else res.status(404).json({ error: 'Task not found' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = { getAllTasks, createTask, updateTask, deleteTask };
