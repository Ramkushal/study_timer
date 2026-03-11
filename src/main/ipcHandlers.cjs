function setupIpcHandlers(ipcMain, db) {
  // Subjects CRUD
  ipcMain.handle('get-subjects', () => {
    return db.prepare('SELECT * FROM subjects WHERE is_archived = 0 ORDER BY created_at DESC').all();
  });

  ipcMain.handle('create-subject', (event, { name, color }) => {
    const stmt = db.prepare('INSERT INTO subjects (name, color) VALUES (?, ?)');
    const info = stmt.run(name, color);
    return info.lastInsertRowid;
  });

  ipcMain.handle('update-subject', (event, { id, name, color }) => {
    const stmt = db.prepare('UPDATE subjects SET name = ?, color = ? WHERE id = ?');
    stmt.run(name, color, id);
    return true;
  });

  ipcMain.handle('delete-subject', (event, { id }) => {
    const stmt = db.prepare('UPDATE subjects SET is_archived = 1 WHERE id = ?');
    stmt.run(id);
    return true;
  });

  // Sessions Support
  ipcMain.handle('save-session', (event, { subjectId, startTime, endTime, duration, date }) => {
    const stmt = db.prepare('INSERT INTO sessions (subject_id, start_time, end_time, duration, date) VALUES (?, ?, ?, ?, ?)');
    const info = stmt.run(subjectId, startTime, endTime, duration, date);

    // Clear active session when normal session completes
    db.prepare('DELETE FROM active_session WHERE id = 1').run();
    return info.lastInsertRowid;
  });

  // Active Session for Crash/Close Recovery
  ipcMain.handle('set-active-session', (event, { subjectId, startTime }) => {
    const stmt = db.prepare('INSERT OR REPLACE INTO active_session (id, subject_id, start_time) VALUES (1, ?, ?)');
    stmt.run(subjectId, startTime);
    return true;
  });

  ipcMain.handle('get-active-session', () => {
    return db.prepare('SELECT * FROM active_session WHERE id = 1').get() || null;
  });

  ipcMain.handle('clear-active-session', () => {
    db.prepare('DELETE FROM active_session WHERE id = 1').run();
    return true;
  });

  // Analytics queries
  ipcMain.handle('get-daily-analytics', (event, { dateStr }) => {
    // dateStr should be 'YYYY-MM-DD'
    return db.prepare(`
      SELECT subject_id, SUM(duration) as total_duration 
      FROM sessions 
      WHERE date = ? 
      GROUP BY subject_id
    `).all(dateStr);
  });

  ipcMain.handle('get-weekly-analytics', (event, { startWeek, endWeek }) => {
    return db.prepare(`
      SELECT date, SUM(duration) as total_duration 
      FROM sessions 
      WHERE date BETWEEN ? AND ? 
      GROUP BY date
      ORDER BY date ASC
    `).all(startWeek, endWeek);
  });

  ipcMain.handle('get-monthly-analytics', (event, { startMonth, endMonth }) => {
    return db.prepare(`
      SELECT date, SUM(duration) as total_duration 
      FROM sessions 
      WHERE date BETWEEN ? AND ? 
      GROUP BY date
      ORDER BY date ASC
    `).all(startMonth, endMonth);
  });

  ipcMain.handle('get-recent-sessions', (event, limit = 10) => {
    return db.prepare(`
      SELECT s.*, sub.name as subject_name, sub.color as subject_color
      FROM sessions s
      JOIN subjects sub ON s.subject_id = sub.id
      ORDER BY s.start_time DESC
      LIMIT ?
    `).all(limit);
  });

  // Tasks CRUD
  ipcMain.handle('get-tasks', () => {
    return db.prepare('SELECT * FROM tasks ORDER BY is_completed ASC, created_at DESC').all();
  });

  ipcMain.handle('create-task', (event, { title }) => {
    const stmt = db.prepare('INSERT INTO tasks (title) VALUES (?)');
    const info = stmt.run(title);
    return info.lastInsertRowid;
  });

  ipcMain.handle('update-task', (event, { id, title }) => {
    const stmt = db.prepare('UPDATE tasks SET title = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    stmt.run(title, id);
    return true;
  });

  ipcMain.handle('toggle-task-completion', (event, { id, isCompleted }) => {
    const stmt = db.prepare('UPDATE tasks SET is_completed = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    stmt.run(isCompleted ? 1 : 0, id);
    return true;
  });

  ipcMain.handle('delete-task', (event, { id }) => {
    const stmt = db.prepare('DELETE FROM tasks WHERE id = ?');
    stmt.run(id);
    return true;
  });
}

module.exports = { setupIpcHandlers };
