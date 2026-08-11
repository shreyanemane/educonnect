const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT s.*, u.full_name, u.email, u.phone, u.username FROM students s JOIN users u ON s.user_id = u.id WHERE u.is_active=true ORDER BY s.roll_number'
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/leaderboard', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT s.id, u.full_name, s.class, s.section, s.roll_number, ROUND(AVG(m.marks_obtained),2) as avg_marks FROM students s JOIN users u ON s.user_id=u.id LEFT JOIN marks m ON s.id=m.student_id GROUP BY s.id,u.full_name,s.class,s.section,s.roll_number ORDER BY avg_marks DESC NULLS LAST'
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const [student, marks, attendance, fees] = await Promise.all([
      pool.query('SELECT s.*, u.full_name, u.email, u.phone FROM students s JOIN users u ON s.user_id=u.id WHERE s.id=$1', [id]),
      pool.query('SELECT m.*, sub.name as subject_name FROM marks m JOIN subjects sub ON m.subject_id=sub.id WHERE m.student_id=$1 ORDER BY m.exam_date DESC', [id]),
      pool.query("SELECT sub.name as subject_name, COUNT(*) as total, COUNT(CASE WHEN a.status='present' THEN 1 END) as present, ROUND(COUNT(CASE WHEN a.status='present' THEN 1 END)*100.0/NULLIF(COUNT(*),0),1) as percentage FROM attendance a JOIN subjects sub ON a.subject_id=sub.id WHERE a.student_id=$1 GROUP BY sub.name", [id]),
      pool.query('SELECT * FROM fees WHERE student_id=$1 ORDER BY due_date DESC', [id])
    ]);
    if (student.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ profile: student.rows[0], marks: marks.rows, attendance: attendance.rows, fees: fees.rows });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', authenticate, authorize('admin'), async (req, res) => {
  const { username, password, full_name, email, phone, roll_number, class: cls, section, batch_year } = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const bcrypt = require('bcryptjs');
    const hash = await bcrypt.hash(password || 'Student123', 10);
    const uRes = await client.query('INSERT INTO users (username,password_hash,role,email,phone,full_name) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id', [username, hash, 'student', email, phone, full_name]);
    const sId = 'STU' + String(Date.now()).slice(-6);
    const sRes = await client.query('INSERT INTO students (user_id,student_id,roll_number,class,section,batch_year,admission_date) VALUES ($1,$2,$3,$4,$5,$6,NOW()) RETURNING *', [uRes.rows[0].id, sId, roll_number, cls, section, batch_year]);
    await client.query('COMMIT');
    res.status(201).json(sRes.rows[0]);
  } catch (err) { await client.query('ROLLBACK'); res.status(500).json({ error: err.message }); }
  finally { client.release(); }
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const sRes = await pool.query('SELECT user_id FROM students WHERE id=$1', [req.params.id]);
    if (sRes.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    await pool.query('UPDATE users SET is_active=false WHERE id=$1', [sRes.rows[0].user_id]);
    res.json({ message: 'Student deactivated' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
