import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ username:'', password:'', full_name:'', email:'', phone:'', department:'', qualification:'' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    axios.get('/api/teachers').then(r => { setTeachers(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault(); setSubmitting(true);
    try {
      await axios.post('/api/teachers', form);
      const res = await axios.get('/api/teachers');
      setTeachers(res.data);
      setShowModal(false);
    } catch (err) {
      alert(err.response?.data?.error || 'Error');
    } finally { setSubmitting(false); }
  };

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <div><h2>👩‍🏫 Teachers</h2><p>{teachers.length} faculty members</p></div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Teacher</button>
      </div>

      <div className="grid grid-3">
        {teachers.map(t => (
          <div key={t.id} className="card" style={{ overflow: 'hidden' }}>
            <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)', padding: '24px 20px 16px', textAlign: 'center' }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px', color: 'white', fontSize: 20, fontWeight: 700 }}>
                {t.full_name?.split(' ').map(w=>w[0]).join('').slice(0,2)}
              </div>
              <div style={{ color: 'white', fontWeight: 700, fontSize: 15 }}>{t.full_name}</div>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 3 }}>{t.department}</div>
            </div>
            <div style={{ padding: '16px 20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {[
                  { label: 'Employee ID', value: t.employee_id },
                  { label: 'Qualification', value: t.qualification || '—' },
                  { label: 'Email', value: t.email || '—' },
                  { label: 'Phone', value: t.phone || '—' },
                ].map(f => (
                  <div key={f.label}>
                    <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)', marginBottom: 2 }}>{f.label}</div>
                    <div style={{ fontSize: 12, fontWeight: 600 }}>{f.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New Teacher</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAdd}>
              <div className="modal-body">
                <div className="grid grid-2">
                  {[
                    { label: 'Full Name', key: 'full_name', required: true },
                    { label: 'Username', key: 'username', required: true },
                    { label: 'Password', key: 'password', type: 'password' },
                    { label: 'Email', key: 'email', type: 'email' },
                    { label: 'Phone', key: 'phone' },
                    { label: 'Department', key: 'department' },
                    { label: 'Qualification', key: 'qualification' },
                  ].map(f => (
                    <div className="form-group" key={f.key}>
                      <label className="form-label">{f.label}</label>
                      <input className="form-control" type={f.type || 'text'} value={form[f.key]}
                        onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} required={f.required} />
                    </div>
                  ))}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Adding...' : 'Add Teacher'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
