const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, async (req, res) => {
  try {
    const result = await pool.query('SELECT sub.*, u.full_name as teacher_name FROM subjects sub LEFT JOIN teachers t ON sub.teacher_id=t.id LEFT JOIN users u ON t.user_id=u.id ORDER BY sub.name');
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', authenticate, authorize('admin','teacher'), async (req, res) => {
  const { name, code, class: cls, teacher_id, max_marks } = req.body;
  try {
    const result = await pool.query('INSERT INTO subjects (name,code,class,teacher_id,max_marks) VALUES ($1,$2,$3,$4,$5) RETURNING *', [name, code, cls, teacher_id, max_marks||100]);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM subjects WHERE id=$1', [req.params.id]);
    res.json({ message: 'Subject deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
