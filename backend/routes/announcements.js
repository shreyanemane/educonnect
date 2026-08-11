const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, async (req, res) => {
  try {
    const result = await pool.query("SELECT a.*, u.full_name as posted_by_name FROM announcements a JOIN users u ON a.posted_by=u.id WHERE a.is_active=true AND (a.target_role='all' OR a.target_role=$1 OR $1='admin') ORDER BY a.created_at DESC", [req.user.role]);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', authenticate, authorize('admin','teacher'), async (req, res) => {
  const { title, content, target_role, expires_at } = req.body;
  try {
    const result = await pool.query('INSERT INTO announcements (title,content,posted_by,target_role,expires_at) VALUES ($1,$2,$3,$4,$5) RETURNING *', [title, content, req.user.id, target_role||'all', expires_at||null]);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    await pool.query('UPDATE announcements SET is_active=false WHERE id=$1', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
