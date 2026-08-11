const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticate } = require('../middleware/auth');

router.get('/inbox', authenticate, async (req, res) => {
  try {
    const result = await pool.query('SELECT m.*, u.full_name as sender_name, u.role as sender_role FROM messages m JOIN users u ON m.sender_id=u.id WHERE m.receiver_id=$1 ORDER BY m.created_at DESC', [req.user.id]);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/sent', authenticate, async (req, res) => {
  try {
    const result = await pool.query('SELECT m.*, u.full_name as receiver_name FROM messages m JOIN users u ON m.receiver_id=u.id WHERE m.sender_id=$1 ORDER BY m.created_at DESC', [req.user.id]);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/contacts', authenticate, async (req, res) => {
  try {
    let q = 'SELECT id, full_name, role, email FROM users WHERE is_active=true AND id!=$1';
    const p = [req.user.id];
    if (req.user.role === 'student' || req.user.role === 'parent') q += " AND role IN ('teacher','admin')";
    res.json((await pool.query(q + ' ORDER BY role,full_name', p)).rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', authenticate, async (req, res) => {
  const { receiver_id, subject, body, parent_message_id } = req.body;
  try {
    const result = await pool.query('INSERT INTO messages (sender_id,receiver_id,subject,body,parent_message_id) VALUES ($1,$2,$3,$4,$5) RETURNING *', [req.user.id, receiver_id, subject, body, parent_message_id||null]);
    await pool.query("INSERT INTO notifications (user_id,title,message,type) VALUES ($1,$2,$3,'general')", [receiver_id, `New message from ${req.user.full_name}`, subject || body.substring(0,60)]);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.patch('/:id/read', authenticate, async (req, res) => {
  try {
    await pool.query('UPDATE messages SET is_read=true WHERE id=$1 AND receiver_id=$2', [req.params.id, req.user.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
