const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/summary/:studentId', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT sub.name as subject, COUNT(*) as total, COUNT(CASE WHEN a.status='present' THEN 1 END) as present, COUNT(CASE WHEN a.status='absent' THEN 1 END) as absent, ROUND(COUNT(CASE WHEN a.status='present' THEN 1 END)*100.0/NULLIF(COUNT(*),0),1) as percentage FROM attendance a JOIN subjects sub ON a.subject_id=sub.id WHERE a.student_id=$1 GROUP BY sub.name",
      [req.params.studentId]
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/', authenticate, async (req, res) => {
  const { subject_id, date } = req.query;
  try {
    let q = 'SELECT a.*, u.full_name as student_name, s.roll_number FROM attendance a JOIN students s ON a.student_id=s.id JOIN users u ON s.user_id=u.id WHERE 1=1';
    const params = [];
    if (subject_id) { params.push(subject_id); q += ` AND a.subject_id=$${params.length}`; }
    if (date) { params.push(date); q += ` AND a.date=$${params.length}`; }
    q += ' ORDER BY s.roll_number';
    res.json((await pool.query(q, params)).rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', authenticate, authorize('teacher', 'admin'), async (req, res) => {
  const { attendance_records } = req.body;
  const tRes = await pool.query('SELECT id FROM teachers WHERE user_id=$1', [req.user.id]);
  const tid = tRes.rows[0]?.id;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const rec of attendance_records) {
      await client.query(
        'INSERT INTO attendance (student_id,subject_id,date,status,marked_by) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (student_id,subject_id,date) DO UPDATE SET status=EXCLUDED.status',
        [rec.student_id, rec.subject_id, rec.date, rec.status, tid]
      );
    }
    await client.query('COMMIT');
    res.json({ message: 'Attendance marked', count: attendance_records.length });
  } catch (err) { await client.query('ROLLBACK'); res.status(500).json({ error: err.message }); }
  finally { client.release(); }
});

module.exports = router;
