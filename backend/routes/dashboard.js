const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, async (req, res) => {
  try {
    const { role, id } = req.user;
    let stats = {};
    if (role === 'admin') {
      const [students, teachers, fees, msgs] = await Promise.all([
        pool.query('SELECT COUNT(*) FROM students'),
        pool.query('SELECT COUNT(*) FROM teachers'),
        pool.query("SELECT COUNT(*) FROM fees WHERE status IN ('pending','overdue')"),
        pool.query('SELECT COUNT(*) FROM messages WHERE is_read=false AND receiver_id=$1', [id])
      ]);
      stats = { total_students: students.rows[0].count, total_teachers: teachers.rows[0].count,
        pending_fees: fees.rows[0].count, unread_messages: msgs.rows[0].count };
    } else if (role === 'teacher') {
      const tRes = await pool.query('SELECT id FROM teachers WHERE user_id=$1', [id]);
      const tid = tRes.rows[0]?.id;
      const [subjects, msgs, ptm] = await Promise.all([
        pool.query('SELECT COUNT(*) FROM subjects WHERE teacher_id=$1', [tid]),
        pool.query('SELECT COUNT(*) FROM messages WHERE receiver_id=$1 AND is_read=false', [id]),
        pool.query("SELECT COUNT(*) FROM ptm_schedules WHERE teacher_id=$1 AND status='scheduled'", [tid])
      ]);
      stats = { subjects: subjects.rows[0].count, unread_messages: msgs.rows[0].count, upcoming_ptm: ptm.rows[0].count };
    } else if (role === 'student') {
      const sRes = await pool.query('SELECT id FROM students WHERE user_id=$1', [id]);
      const sid = sRes.rows[0]?.id;
      if (sid) {
        const [avg, att, fees] = await Promise.all([
          pool.query('SELECT ROUND(AVG(marks_obtained),1) as avg FROM marks WHERE student_id=$1', [sid]),
          pool.query("SELECT ROUND(COUNT(CASE WHEN status='present' THEN 1 END)*100.0/NULLIF(COUNT(*),0),1) as pct FROM attendance WHERE student_id=$1", [sid]),
          pool.query("SELECT COUNT(*) FROM fees WHERE student_id=$1 AND status IN ('pending','overdue')", [sid])
        ]);
        stats = { avg_marks: avg.rows[0].avg || 0, attendance_pct: att.rows[0].pct || 0, pending_fees: fees.rows[0].count, student_id: sid };
      }
    } else if (role === 'parent') {
      const pRes = await pool.query('SELECT p.*, s.id as sid FROM parents p JOIN students s ON p.student_id = s.id WHERE p.user_id=$1', [id]);
      const sid = pRes.rows[0]?.sid;
      if (sid) {
        const [avg, fees] = await Promise.all([
          pool.query('SELECT ROUND(AVG(marks_obtained),1) as avg FROM marks WHERE student_id=$1', [sid]),
          pool.query("SELECT COUNT(*) FROM fees WHERE student_id=$1 AND status IN ('pending','overdue')", [sid])
        ]);
        stats = { avg_marks: avg.rows[0].avg || 0, pending_fees: fees.rows[0].count, student_id: sid };
      }
    }
    const [notifs, announcements] = await Promise.all([
      pool.query('SELECT * FROM notifications WHERE user_id=$1 AND is_read=false ORDER BY created_at DESC LIMIT 5', [id]),
      pool.query("SELECT a.*, u.full_name as posted_by_name FROM announcements a JOIN users u ON a.posted_by=u.id WHERE a.is_active=true AND (a.target_role='all' OR a.target_role=$1) ORDER BY a.created_at DESC LIMIT 5", [role])
    ]);
    res.json({ stats, notifications: notifs.rows, announcements: announcements.rows });
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

module.exports = router;
