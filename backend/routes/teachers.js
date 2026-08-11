const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/', authenticate, async (req, res) => {
  try {
    const result = await pool.query('SELECT t.*, u.full_name, u.email, u.phone, u.username FROM teachers t JOIN users u ON t.user_id=u.id WHERE u.is_active=true ORDER BY u.full_name');
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', authenticate, authorize('admin'), async (req, res) => {
  const { username, password, full_name, email, phone, department, qualification } = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const bcrypt = require('bcryptjs');
    const hash = await bcrypt.hash(password || 'Teacher123', 10);
    const uRes = await client.query('INSERT INTO users (username,password_hash,role,email,phone,full_name) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id', [username, hash, 'teacher', email, phone, full_name]);
    const empId = 'EMP' + String(Date.now()).slice(-6);
    const tRes = await client.query('INSERT INTO teachers (user_id,employee_id,department,qualification) VALUES ($1,$2,$3,$4) RETURNING *', [uRes.rows[0].id, empId, department, qualification]);
    await client.query('COMMIT');
    res.status(201).json(tRes.rows[0]);
  } catch (err) { await client.query('ROLLBACK'); res.status(500).json({ error: err.message }); }
  finally { client.release(); }
});

module.exports = router;
