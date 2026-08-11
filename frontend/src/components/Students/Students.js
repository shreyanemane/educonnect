import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

export default function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ username:'', password:'', full_name:'', email:'', roll_number:'', class:'FY', section:'A', batch_year:2023 });
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/api/students').then(r => { setStudents(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const filtered = students.filter(s =>
    s.full_name.toLowerCase().includes(search.toLowerCase()) ||
    s.student_id.toLowerCase().includes(search.toLowerCase()) ||
    s.roll_number?.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.post('/api/students', form);
      const res = await axios.get('/api/students');
      setStudents(res.data);
      setShowModal(false);
      setForm({ username:'', password:'', full_name:'', email:'', roll_number:'', class:'FY', section:'A', batch_year:2023 });
    } catch (err) {
      alert(err.response?.data?.error || 'Error adding student');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>🎓 Students</h2>
          <p>{filtered.length} students enrolled</p>
        </div>
        <div className="flex gap-2">
          <input className="form-control" placeholder="🔍 Search students..." value={search}
            onChange={e => setSearch(e.target.value)} style={{ width: 220 }} />
          {user?.role === 'admin' && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Student</button>
          )}
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Student</th>
                <th>ID</th>
                <th>Class</th>
                <th>Section</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, i) => (
                <tr key={s.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                  <td>
                    <div className="flex-center gap-2">
                      <div className="user-avatar-sm" style={{ width: 32, height: 32, fontSize: 12 }}>
                        {s.full_name.split(' ').map(w=>w[0]).join('').slice(0,2)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{s.full_name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.username}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="badge badge-blue">{s.student_id}</span></td>
                  <td>{s.class}</td>
                  <td><span className="badge badge-gray">{s.section}</span></td>
                  <td style={{ color: 'var(--text-secondary)' }}>{s.email || '-'}</td>
                  <td>
                    <button className="btn btn-secondary btn-sm"
                      onClick={() => navigate(`/students/${s.id}`)}>
                      👁 View Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="empty-state"><div className="empty-icon">🎓</div><p>No students found</p></div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New Student</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAdd}>
              <div className="modal-body">
                <div className="grid grid-2">
                  {[
                    { label: 'Full Name', key: 'full_name', type: 'text', required: true },
                    { label: 'Username', key: 'username', type: 'text', required: true },
                    { label: 'Password', key: 'password', type: 'password' },
                    { label: 'Email', key: 'email', type: 'email' },
                    { label: 'Roll Number', key: 'roll_number', type: 'text' },
                    { label: 'Batch Year', key: 'batch_year', type: 'number' },
                  ].map(f => (
                    <div className="form-group" key={f.key}>
                      <label className="form-label">{f.label}</label>
                      <input className="form-control" type={f.type} value={form[f.key]}
                        onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} required={f.required} />
                    </div>
                  ))}
                  <div className="form-group">
                    <label className="form-label">Class</label>
                    <select className="form-control" value={form.class}
                      onChange={e => setForm(p => ({ ...p, class: e.target.value }))}>
                      {['FY','SY','TY','LY'].map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Section</label>
                    <select className="form-control" value={form.section}
                      onChange={e => setForm(p => ({ ...p, section: e.target.value }))}>
                      {['A','B','C','D'].map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Adding...' : 'Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
