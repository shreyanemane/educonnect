import React, { useState } from 'react';
import axios from 'axios';

export default function AddStudentModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({
    username: '', password: '', full_name: '', email: '',
    phone: '', roll_number: '', class: 'FY', section: 'A', batch_year: 2024
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      await axios.post('/api/students', form);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add student');
    } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>🎓 Add New Student</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-danger">{error}</div>}
            <div className="grid grid-2">
              {[
                { label: 'Full Name *', key: 'full_name', required: true },
                { label: 'Username *', key: 'username', required: true },
                { label: 'Password', key: 'password', type: 'password' },
                { label: 'Email', key: 'email', type: 'email' },
                { label: 'Phone', key: 'phone' },
                { label: 'Roll Number', key: 'roll_number' },
                { label: 'Batch Year', key: 'batch_year', type: 'number' },
              ].map(f => (
                <div className="form-group" key={f.key}>
                  <label className="form-label">{f.label}</label>
                  <input className="form-control" type={f.type || 'text'} value={form[f.key]}
                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    required={f.required} />
                </div>
              ))}
              <div className="form-group">
                <label className="form-label">Class</label>
                <select className="form-control" value={form.class}
                  onChange={e => setForm(p => ({ ...p, class: e.target.value }))}>
                  {['FY', 'SY', 'TY', 'LY'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Section</label>
                <select className="form-control" value={form.section}
                  onChange={e => setForm(p => ({ ...p, section: e.target.value }))}>
                  {['A', 'B', 'C', 'D'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Adding...' : '➕ Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
