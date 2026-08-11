import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

export default function Assignments() {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ subject_id: '', title: '', description: '', due_date: '', max_marks: 10 });

  const load = () => {
    Promise.all([
      axios.get('/api/assignments'),
      axios.get('/api/subjects'),
    ]).then(([aRes, sRes]) => {
      setAssignments(aRes.data); setSubjects(sRes.data); setLoading(false);
    }).catch(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/assignments', form);
      load(); setShowModal(false);
    } catch (err) { alert(err.response?.data?.error || 'Error'); }
  };

  const isTeacher = user?.role === 'teacher' || user?.role === 'admin';
  const today = new Date().toISOString().split('T')[0];

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <div><h2>📚 Assignments</h2><p>{assignments.length} total assignments</p></div>
        {isTeacher && <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Assignment</button>}
      </div>

      <div className="grid grid-2" style={{ gap: 16 }}>
        {assignments.map(a => {
          const isPast = a.due_date < today;
          const isDueSoon = !isPast && new Date(a.due_date) - new Date() < 86400000 * 3;
          return (
            <div key={a.id} className="card" style={{ borderLeft: `4px solid ${isPast ? '#ef4444' : isDueSoon ? '#f59e0b' : '#4f46e5'}` }}>
              <div className="card-body">
                <div className="flex-between" style={{ marginBottom: 8 }}>
                  <span className="badge badge-blue">{a.subject_name}</span>
                  <span className={`badge ${isPast ? 'badge-red' : isDueSoon ? 'badge-yellow' : 'badge-green'}`}>
                    {isPast ? '⏰ Overdue' : isDueSoon ? '⚠️ Due Soon' : '📅 Upcoming'}
                  </span>
                </div>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>{a.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 12, lineHeight: 1.6 }}>{a.description}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)' }}>
                  <span>👤 {a.teacher_name}</span>
                  <span>📅 Due: <strong style={{ color: isPast ? 'var(--danger)' : 'var(--text-primary)' }}>
                    {new Date(a.due_date).toLocaleDateString()}
                  </strong></span>
                  <span>📝 Max: {a.max_marks} marks</span>
                </div>
              </div>
            </div>
          );
        })}
        {assignments.length === 0 && (
          <div className="card" style={{ gridColumn: '1/-1' }}>
            <div className="card-body">
              <div className="empty-state"><div className="empty-icon">📚</div><p>No assignments yet</p></div>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>New Assignment</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAdd}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <select className="form-control" value={form.subject_id}
                    onChange={e => setForm(p=>({...p,subject_id:e.target.value}))} required>
                    <option value="">Select subject...</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Title</label>
                  <input className="form-control" value={form.title}
                    onChange={e => setForm(p=>({...p,title:e.target.value}))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" rows={3} value={form.description}
                    onChange={e => setForm(p=>({...p,description:e.target.value}))} style={{ resize: 'vertical' }} />
                </div>
                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Due Date</label>
                    <input className="form-control" type="date" value={form.due_date}
                      onChange={e => setForm(p=>({...p,due_date:e.target.value}))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Max Marks</label>
                    <input className="form-control" type="number" value={form.max_marks}
                      onChange={e => setForm(p=>({...p,max_marks:e.target.value}))} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Assignment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
