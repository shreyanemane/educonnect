const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/student/:studentId', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT m.*, sub.name as subject_name FROM marks m JOIN subjects sub ON m.subject_id=sub.id WHERE m.student_id=$1 ORDER BY m.exam_date DESC',
      [req.params.studentId]
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/analytics/:studentId', authenticate, async (req, res) => {
  try {
    const { studentId } = req.params;
    const [bySubject, trend] = await Promise.all([
      pool.query('SELECT sub.name, m.exam_type, ROUND(AVG(m.marks_obtained),2) as avg, MAX(m.marks_obtained) as highest, MIN(m.marks_obtained) as lowest FROM marks m JOIN subjects sub ON m.subject_id=sub.id WHERE m.student_id=$1 GROUP BY sub.name,m.exam_type ORDER BY sub.name', [studentId]),
      pool.query('SELECT sub.name as subject, m.exam_type, m.marks_obtained, m.exam_date FROM marks m JOIN subjects sub ON m.subject_id=sub.id WHERE m.student_id=$1 ORDER BY m.exam_date', [studentId])
    ]);
    res.json({ bySubject: bySubject.rows, trend: trend.rows });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', authenticate, authorize('teacher', 'admin'), async (req, res) => {
  const { student_id, subject_id, exam_type, marks_obtained, max_marks, exam_date, remarks } = req.body;
  try {
    const tRes = await pool.query('SELECT id FROM teachers WHERE user_id=$1', [req.user.id]);
    const tid = tRes.rows[0]?.id;
    const result = await pool.query(
      'INSERT INTO marks (student_id,subject_id,exam_type,marks_obtained,max_marks,exam_date,remarks,entered_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *',
      [student_id, subject_id, exam_type, marks_obtained, max_marks||100, exam_date, remarks, tid]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
