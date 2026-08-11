const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, async (req, res) => {
  try {
    const result = await pool.query('SELECT p.*, u_s.full_name as student_name, u_t.full_name as teacher_name, u_p.full_name as parent_name FROM ptm_schedules p JOIN students s ON p.student_id=s.id JOIN users u_s ON s.user_id=u_s.id JOIN teachers t ON p.teacher_id=t.id JOIN users u_t ON t.user_id=u_t.id JOIN parents pr ON p.parent_id=pr.id JOIN users u_p ON pr.user_id=u_p.id ORDER BY p.scheduled_date,p.time_slot');
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', authenticate, async (req, res) => {
  const { teacher_id, student_id, parent_id, scheduled_date, time_slot } = req.body;
  try {
    const conflict = await pool.query('SELECT id FROM ptm_schedules WHERE teacher_id=$1 AND scheduled_date=$2 AND time_slot=$3', [teacher_id, scheduled_date, time_slot]);
    if (conflict.rows.length > 0) return res.status(409).json({ error: 'Time slot already booked' });
    const result = await pool.query('INSERT INTO ptm_schedules (teacher_id,student_id,parent_id,scheduled_date,time_slot) VALUES ($1,$2,$3,$4,$5) RETURNING *', [teacher_id, student_id, parent_id, scheduled_date, time_slot]);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.patch('/:id/status', authenticate, async (req, res) => {
  try {
    await pool.query('UPDATE ptm_schedules SET status=$1 WHERE id=$2', [req.body.status, req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
