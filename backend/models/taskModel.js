const db = require('../config/db');

const Task = {
  getAll: async () => {
    const [rows] = await db.execute('SELECT * FROM tasks ORDER BY due_date ASC');
    return rows.map(r => ({ ...r, done: !!r.done }));
  },

  create: async (title, due_date, priority) => {
    const [result] = await db.execute(
      'INSERT INTO tasks (title, due_date, priority, done) VALUES (?, ?, ?, ?)',
      [title, due_date, priority || 'tavaline', 0]
    );
    return { id: result.insertId, title, due_date, priority: priority || 'tavaline', done: false };
  },

  update: async (id, updates) => {
    const [result] = await db.execute(
      'UPDATE tasks SET title = ?, due_date = ?, priority = ?, done = ? WHERE id = ?',
      [updates.title, updates.due_date, updates.priority, updates.done ? 1 : 0, id]
    );
    return result.affectedRows > 0;
  },

  delete: async (id) => {
    const [result] = await db.execute('DELETE FROM tasks WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
};

module.exports = Task;
