import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

export default function Fees() {
  const { user } = useAuth();
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [payModal, setPayModal] = useState(null);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ student_id:'', fee_type:'tuition', amount:'', due_date:'', academic_year:'2024-25' });
  const [payForm, setPayForm] = useState({ amount_paid:'', payment_method:'online', transaction_id:'' });
  const isAdmin = user?.role === 'admin';

  const load = async () => {
    try {
      if (isAdmin) {
        const [feesRes, stuRes] = await Promise.all([
          axios.get('/api/fees'),
          axios.get('/api/students'),
        ]);
        setFees(feesRes.data); setStudents(stuRes.data);
      } else {
        // For student/parent - need student ID from dashboard
        const dashRes = await axios.get('/api/dashboard');
        const sid = dashRes.data.stats.student_id;
        if (sid) {
          const feesRes = await axios.get(`/api/fees/student/${sid}`);
          setFees(feesRes.data);
        }
      }
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/fees', form);
      load(); setShowModal(false);
    } catch (err) { alert(err.response?.data?.error || 'Error'); }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`/api/fees/${payModal.id}/pay`, payForm);
      load(); setPayModal(null);
      alert('Payment recorded successfully!');
    } catch (err) { alert(err.response?.data?.error || 'Error'); }
  };

  const statusStyle = {
    paid: { badge: 'badge-green', icon: '✅' },
    pending: { badge: 'badge-yellow', icon: '⏳' },
    overdue: { badge: 'badge-red', icon: '🔴' },
    partial: { badge: 'badge-blue', icon: '💫' },
  };

  const totalAmount = fees.reduce((s, f) => s + parseFloat(f.amount), 0);
  const paidAmount = fees.filter(f => f.status === 'paid').reduce((s, f) => s + parseFloat(f.amount), 0);
  const overdueAmount = fees.filter(f => f.status === 'overdue').reduce((s, f) => s + parseFloat(f.amount), 0);

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <div><h2>💰 Fee Management</h2><p>Track and manage fee payments</p></div>
        {isAdmin && <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Fee</button>}
      </div>

      <div className="grid grid-3" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total Amount', value: `₹${totalAmount.toLocaleString()}`, icon: '💳', color: 'blue' },
          { label: 'Collected', value: `₹${paidAmount.toLocaleString()}`, icon: '✅', color: 'green' },
          { label: 'Overdue', value: `₹${overdueAmount.toLocaleString()}`, icon: '⚠️', color: 'red' },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">Fee Records</span></div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {isAdmin && <th>Student</th>}
                <th>Fee Type</th>
                <th>Amount</th>
                <th>Due Date</th>
                <th>Year</th>
                <th>Status</th>
                {isAdmin && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {fees.map(f => (
                <tr key={f.id}>
                  {isAdmin && <td style={{ fontWeight: 600 }}>{f.student_name}<br/><span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{f.student_code}</span></td>}
                  <td style={{ textTransform: 'capitalize', fontWeight: 500 }}>{f.fee_type}</td>
                  <td style={{ fontWeight: 700 }}>₹{parseFloat(f.amount).toLocaleString()}</td>
                  <td style={{ color: f.status === 'overdue' ? 'var(--danger)' : 'var(--text-primary)' }}>
                    {new Date(f.due_date).toLocaleDateString()}
                  </td>
                  <td>{f.academic_year}</td>
                  <td>
                    <span className={`badge ${statusStyle[f.status]?.badge || 'badge-gray'}`}>
                      {statusStyle[f.status]?.icon} {f.status}
                    </span>
                  </td>
                  {isAdmin && f.status !== 'paid' && (
                    <td>
                      <button className="btn btn-success btn-sm" onClick={() => {
                        setPayModal(f);
                        setPayForm({ amount_paid: f.amount, payment_method: 'online', transaction_id: '' });
                      }}>
                        💳 Record Payment
                      </button>
                    </td>
                  )}
                  {isAdmin && f.status === 'paid' && <td><span className="badge badge-green">✅ Paid</span></td>}
                </tr>
              ))}
            </tbody>
          </table>
          {fees.length === 0 && (
            <div className="empty-state"><div className="empty-icon">💰</div><p>No fee records</p></div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Fee Record</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAdd}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Student</label>
                  <select className="form-control" value={form.student_id}
                    onChange={e => setForm(p=>({...p,student_id:e.target.value}))} required>
                    <option value="">Select student...</option>
                    {students.map(s => <option key={s.id} value={s.id}>{s.full_name} ({s.student_id})</option>)}
                  </select>
                </div>
                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Fee Type</label>
                    <select className="form-control" value={form.fee_type}
                      onChange={e => setForm(p=>({...p,fee_type:e.target.value}))}>
                      {['tuition','exam','library','lab','hostel','transport'].map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Amount (₹)</label>
                    <input className="form-control" type="number" value={form.amount}
                      onChange={e => setForm(p=>({...p,amount:e.target.value}))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Due Date</label>
                    <input className="form-control" type="date" value={form.due_date}
                      onChange={e => setForm(p=>({...p,due_date:e.target.value}))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Academic Year</label>
                    <input className="form-control" value={form.academic_year}
                      onChange={e => setForm(p=>({...p,academic_year:e.target.value}))} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Fee</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {payModal && (
        <div className="modal-overlay" onClick={() => setPayModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>💳 Record Payment</h3>
              <button className="modal-close" onClick={() => setPayModal(null)}>✕</button>
            </div>
            <form onSubmit={handlePay}>
              <div className="modal-body">
                <div className="alert alert-info" style={{ marginBottom: 16 }}>
                  Fee: <strong>{payModal.fee_type}</strong> — ₹{parseFloat(payModal.amount).toLocaleString()}
                </div>
                <div className="form-group">
                  <label className="form-label">Amount Paid (₹)</label>
                  <input className="form-control" type="number" value={payForm.amount_paid}
                    onChange={e => setPayForm(p=>({...p,amount_paid:e.target.value}))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Payment Method</label>
                  <select className="form-control" value={payForm.payment_method}
                    onChange={e => setPayForm(p=>({...p,payment_method:e.target.value}))}>
                    {['online','cash','cheque','dd','upi'].map(m=><option key={m}>{m}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Transaction ID</label>
                  <input className="form-control" value={payForm.transaction_id}
                    onChange={e => setPayForm(p=>({...p,transaction_id:e.target.value}))} placeholder="Optional" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setPayModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-success">✅ Confirm Payment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
