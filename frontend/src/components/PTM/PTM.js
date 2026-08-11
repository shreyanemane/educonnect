import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

export default function PTM() {
  const { user } = useAuth();
  const [ptms, setPtms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [parents, setParents] = useState([]);
  const [form, setForm] = useState({ teacher_id: '', student_id: '', parent_id: '', scheduled_date: '', time_slot: '10:00-10:30' });

  const timeSlots = ['09:00-09:30','09:30-10:00','10:00-10:30','10:30-11:00','11:00-11:30','11:30-12:00','14:00-14:30','14:30-15:00','15:00-15:30'];

  const load = async () => {
    try {
      const [ptmRes, tRes, sRes] = await Promise.all([
        axios.get('/api/ptm'),
        axios.get('/api/teachers'),
        axios.get('/api/students'),
      ]);
      setPtms(ptmRes.data); setTeachers(tRes.data); setStudents(sRes.data);
    } catch {} finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleBook = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/ptm', form);
      load(); setShowModal(false);
    } catch (err) { alert(err.response?.data?.error || 'Error booking slot'); }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.patch(`/api/ptm/${id}/status`, { status });
      load();
    } catch {}
  };

  const statusBadge = {
    scheduled: 'badge-blue', completed: 'badge-green',
    cancelled: 'badge-red', no_show: 'badge-yellow'
  };

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <div><h2>📅 PTM Schedule</h2><p>Parent-Teacher Meeting management</p></div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Book PTM Slot</button>
      </div>

      <div className="alert alert-info" style={{ marginBottom: 20 }}>
        📅 <strong>Upcoming PTM:</strong> Monthly parent-teacher meetings help track student progress.
        Parents can book available time slots with teachers.
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">All PTM Schedules</span></div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Date</th><th>Time Slot</th><th>Student</th><th>Teacher</th><th>Parent</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {ptms.map(p => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600 }}>{new Date(p.scheduled_date).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</td>
                  <td><span className="badge badge-blue">⏰ {p.time_slot}</span></td>
                  <td>{p.student_name}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{p.teacher_name}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{p.parent_name}</td>
                  <td><span className={`badge ${statusBadge[p.status]}`}>{p.status}</span></td>
                  <td>
                    {p.status === 'scheduled' && (user?.role === 'admin' || user?.role === 'teacher') && (
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-success btn-sm" onClick={() => updateStatus(p.id, 'completed')}>✓ Done</button>
                        <button className="btn btn-danger btn-sm" onClick={() => updateStatus(p.id, 'cancelled')}>✕</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {ptms.length === 0 && (
            <div className="empty-state"><div className="empty-icon">📅</div><p>No PTM scheduled</p></div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Book PTM Slot</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleBook}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Teacher</label>
                  <select className="form-control" value={form.teacher_id}
                    onChange={e => setForm(p=>({...p,teacher_id:e.target.value}))} required>
                    <option value="">Select teacher...</option>
                    {teachers.map(t => <option key={t.id} value={t.id}>{t.full_name} ({t.department})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Student</label>
                  <select className="form-control" value={form.student_id}
                    onChange={e => setForm(p=>({...p,student_id:e.target.value}))} required>
                    <option value="">Select student...</option>
                    {students.map(s => <option key={s.id} value={s.id}>{s.full_name} ({s.student_id})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Parent ID (leave as 1 if unsure)</label>
                  <input className="form-control" type="number" value={form.parent_id}
                    onChange={e => setForm(p=>({...p,parent_id:e.target.value}))} placeholder="1" required />
                </div>
                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Date</label>
                    <input className="form-control" type="date" value={form.scheduled_date}
                      onChange={e => setForm(p=>({...p,scheduled_date:e.target.value}))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Time Slot</label>
                    <select className="form-control" value={form.time_slot}
                      onChange={e => setForm(p=>({...p,time_slot:e.target.value}))}>
                      {timeSlots.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">📅 Book Slot</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
