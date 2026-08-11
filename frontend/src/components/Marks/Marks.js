import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

export default function Marks() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [form, setForm] = useState({
    student_id: '', subject_id: '', exam_type: 'unit_test',
    marks_obtained: '', max_marks: 100, exam_date: '', remarks: ''
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    Promise.all([
      axios.get('/api/students'),
      axios.get('/api/subjects'),
    ]).then(([sRes, subRes]) => {
      setStudents(sRes.data);
      setSubjects(subRes.data);
    });
  }, []);

  const loadMarks = (sid) => {
    if (!sid) return;
    setLoading(true);
    axios.get(`/api/marks/student/${sid}`)
      .then(r => { setMarks(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  };

  const handleStudentChange = (e) => {
    setSelectedStudent(e.target.value);
    loadMarks(e.target.value);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.post('/api/marks', { ...form, student_id: form.student_id || selectedStudent });
      setMsg('✅ Marks added successfully!');
      setShowModal(false);
      loadMarks(selectedStudent);
      setForm({ student_id: '', subject_id: '', exam_type: 'unit_test', marks_obtained: '', max_marks: 100, exam_date: '', remarks: '' });
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      alert(err.response?.data?.error || 'Error adding marks');
    } finally { setSaving(false); }
  };

  const examTypes = ['unit_test', 'midterm', 'final', 'assignment', 'practical'];
  const gradeBadge = (pct) => pct >= 75 ? 'badge-green' : pct >= 50 ? 'badge-yellow' : 'badge-red';
  const grade = (pct) => pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : pct >= 50 ? 'D' : 'F';

  return (
    <div>
      <div className="page-header">
        <div><h2>📝 Marks Management</h2><p>Enter and manage student marks</p></div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Marks</button>
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body">
          <div className="grid grid-2">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Select Student to View Marks</label>
              <select className="form-control" value={selectedStudent} onChange={handleStudentChange}>
                <option value="">Select a student...</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.full_name} ({s.student_id})</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {selectedStudent && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">📊 Marks for {students.find(s => s.id == selectedStudent)?.full_name}</span>
            <button className="btn btn-primary btn-sm" onClick={() => {
              setForm(p => ({ ...p, student_id: selectedStudent }));
              setShowModal(true);
            }}>+ Add Mark</button>
          </div>
          {loading ? (
            <div className="loading-container"><div className="spinner"></div></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Subject</th><th>Exam Type</th><th>Marks</th>
                    <th>Out of</th><th>%</th><th>Grade</th><th>Date</th><th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {marks.map(m => {
                    const pct = ((m.marks_obtained / m.max_marks) * 100).toFixed(1);
                    return (
                      <tr key={m.id}>
                        <td style={{ fontWeight: 600 }}>{m.subject_name}</td>
                        <td>
                          <span className="badge badge-blue">{m.exam_type.replace(/_/g, ' ')}</span>
                        </td>
                        <td style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 16 }}>
                          {m.marks_obtained}
                        </td>
                        <td style={{ color: 'var(--text-muted)' }}>{m.max_marks}</td>
                        <td>
                          <span className={`badge ${gradeBadge(pct)}`}>{pct}%</span>
                        </td>
                        <td style={{ fontWeight: 700 }}>{grade(pct)}</td>
                        <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
                          {m.exam_date ? new Date(m.exam_date).toLocaleDateString() : '—'}
                        </td>
                        <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{m.remarks || '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {marks.length === 0 && (
                <div className="empty-state">
                  <div className="empty-icon">📝</div>
                  <p>No marks entered yet for this student</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {!selectedStudent && (
        <div className="card">
          <div className="card-body">
            <div className="empty-state">
              <div className="empty-icon">📝</div>
              <p>Select a student above to view and manage marks</p>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>➕ Add Marks</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAdd}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Student</label>
                  <select className="form-control" value={form.student_id || selectedStudent}
                    onChange={e => setForm(p => ({ ...p, student_id: e.target.value }))} required>
                    <option value="">Select student...</option>
                    {students.map(s => (
                      <option key={s.id} value={s.id}>{s.full_name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <select className="form-control" value={form.subject_id}
                    onChange={e => setForm(p => ({ ...p, subject_id: e.target.value }))} required>
                    <option value="">Select subject...</option>
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Exam Type</label>
                  <select className="form-control" value={form.exam_type}
                    onChange={e => setForm(p => ({ ...p, exam_type: e.target.value }))}>
                    {examTypes.map(t => (
                      <option key={t} value={t}>{t.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Marks Obtained</label>
                    <input className="form-control" type="number" min="0" max={form.max_marks}
                      value={form.marks_obtained}
                      onChange={e => setForm(p => ({ ...p, marks_obtained: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Out of (Max Marks)</label>
                    <input className="form-control" type="number" value={form.max_marks}
                      onChange={e => setForm(p => ({ ...p, max_marks: e.target.value }))} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Exam Date</label>
                  <input className="form-control" type="date" value={form.exam_date}
                    onChange={e => setForm(p => ({ ...p, exam_date: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Teacher Remarks (optional)</label>
                  <textarea className="form-control" rows={2} value={form.remarks}
                    onChange={e => setForm(p => ({ ...p, remarks: e.target.value }))}
                    placeholder="e.g. Good improvement, Needs more practice..." style={{ resize: 'vertical' }} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : '💾 Save Marks'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
