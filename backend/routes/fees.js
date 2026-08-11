const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/student/:studentId', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT f.*, COALESCE(SUM(fp.amount_paid),0) as paid_amount FROM fees f LEFT JOIN fee_payments fp ON f.id=fp.fee_id WHERE f.student_id=$1 GROUP BY f.id ORDER BY f.due_date DESC',
      [req.params.studentId]
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/', authenticate, authorize('admin','teacher'), async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT f.*, u.full_name as student_name, s.student_id as student_code, COALESCE(SUM(fp.amount_paid),0) as paid_amount FROM fees f JOIN students s ON f.student_id=s.id JOIN users u ON s.user_id=u.id LEFT JOIN fee_payments fp ON f.id=fp.fee_id GROUP BY f.id,u.full_name,s.student_id ORDER BY f.due_date'
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', authenticate, authorize('admin'), async (req, res) => {
  const { student_id, fee_type, amount, due_date, academic_year, semester } = req.body;
  try {
    const result = await pool.query('INSERT INTO fees (student_id,fee_type,amount,due_date,academic_year,semester) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *', [student_id, fee_type, amount, due_date, academic_year, semester]);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/:feeId/pay', authenticate, authorize('admin'), async (req, res) => {
  const { amount_paid, payment_method, transaction_id } = req.body;
  try {
    await pool.query('INSERT INTO fee_payments (fee_id,amount_paid,payment_method,transaction_id,received_by) VALUES ($1,$2,$3,$4,$5)', [req.params.feeId, amount_paid, payment_method, transaction_id, req.user.id]);
    const fee = await pool.query('SELECT amount FROM fees WHERE id=$1', [req.params.feeId]);
    const paid = await pool.query('SELECT SUM(amount_paid) as total FROM fee_payments WHERE fee_id=$1', [req.params.feeId]);
    const status = paid.rows[0].total >= fee.rows[0].amount ? 'paid' : 'partial';
    await pool.query('UPDATE fees SET status=$1 WHERE id=$2', [status, req.params.feeId]);
    res.json({ message: 'Payment recorded', status });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
