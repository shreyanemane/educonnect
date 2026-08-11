const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, async (req, res) => {
  try {
    const result = await pool.query('SELECT a.*, sub.name as subject_name, u.full_name as teacher_name FROM assignments a JOIN subjects sub ON a.subject_id=sub.id JOIN teachers t ON a.teacher_id=t.id JOIN users u ON t.user_id=u.id ORDER BY a.due_date');
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', authenticate, authorize('teacher','admin'), async (req, res) => {
  const { subject_id, title, description, due_date, max_marks } = req.body;
  try {
    const tRes = await pool.query('SELECT id FROM teachers WHERE user_id=$1', [req.user.id]);
    const tid = tRes.rows[0]?.id || 1;
    const result = await pool.query('INSERT INTO assignments (subject_id,teacher_id,title,description,due_date,max_marks) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *', [subject_id, tid, title, description, due_date, max_marks||10]);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
