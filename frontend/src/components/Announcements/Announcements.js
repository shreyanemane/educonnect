import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

export default function Announcements() {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', target_role: 'all' });

  const load = () => {
    axios.get('/api/announcements').then(r => { setAnnouncements(r.data); setLoading(false); }).catch(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/announcements', form);
      load(); setShowModal(false);
      setForm({ title: '', content: '', target_role: 'all' });
    } catch (err) { alert(err.response?.data?.error || 'Error'); }
  };

  const targetColors = { all: 'badge-purple', student: 'badge-blue', teacher: 'badge-green', parent: 'badge-yellow' };
  const canPost = user?.role === 'admin' || user?.role === 'teacher';

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <div><h2>📢 Announcements</h2><p>School-wide notices and updates</p></div>
        {canPost && <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Post Announcement</button>}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {announcements.length === 0 ? (
          <div className="card"><div className="card-body">
            <div className="empty-state"><div className="empty-icon">📢</div><p>No announcements yet</p></div>
          </div></div>
        ) : (
          announcements.map(a => (
            <div key={a.id} className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
              <div className="card-body">
                <div className="flex-between" style={{ marginBottom: 10 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 700 }}>📌 {a.title}</h3>
                  <span className={`badge ${targetColors[a.target_role] || 'badge-gray'}`}>
                    For: {a.target_role}
                  </span>
                </div>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: 14 }}>{a.content}</p>
                <div style={{ marginTop: 12, display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-muted)' }}>
                  <span>👤 {a.posted_by_name}</span>
                  <span>📅 {new Date(a.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Post Announcement</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAdd}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Title</label>
                  <input className="form-control" value={form.title}
                    onChange={e => setForm(p=>({...p,title:e.target.value}))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Content</label>
                  <textarea className="form-control" rows={4} value={form.content}
                    onChange={e => setForm(p=>({...p,content:e.target.value}))} required style={{ resize: 'vertical' }} />
                </div>
                <div className="form-group">
                  <label className="form-label">Target Audience</label>
                  <select className="form-control" value={form.target_role}
                    onChange={e => setForm(p=>({...p,target_role:e.target.value}))}>
                    <option value="all">All (Everyone)</option>
                    <option value="student">Students Only</option>
                    <option value="teacher">Teachers Only</option>
                    <option value="parent">Parents Only</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">📢 Post</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
