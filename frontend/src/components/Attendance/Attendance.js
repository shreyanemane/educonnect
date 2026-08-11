import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

export default function Attendance() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [records, setRecords] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [summary, setSummary] = useState([]);

  useEffect(() => {
    Promise.all([
      axios.get('/api/subjects'),
      user?.role === 'student' || user?.role === 'parent' ? Promise.resolve({ data: [] }) : axios.get('/api/students'),
    ]).then(([subRes, stuRes]) => {
      setSubjects(subRes.data);
      setStudents(stuRes.data);
    }).catch(() => {});

    // For students, load their attendance summary
    if (user?.role === 'student') {
      axios.get('/api/dashboard').then(res => {
        // Load student-specific attendance
      }).catch(() => {});
    }
  }, [user]);

  const loadAttendance = async () => {
    if (!selectedSubject || !selectedDate) return;
    setLoading(true);
    try {
      const res = await axios.get(`/api/attendance?subject_id=${selectedSubject}&date=${selectedDate}`);
      const rec = {};
      res.data.forEach(r => { rec[r.student_id] = r.status; });
      setRecords(rec);
      setAttendance(res.data);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { loadAttendance(); }, [selectedSubject, selectedDate]);

  const markAll = (status) => {
    const rec = {};
    students.forEach(s => { rec[s.id] = status; });
    setRecords(rec);
  };

  const handleSave = async () => {
    if (!selectedSubject) return alert('Select a subject first');
    setSaving(true);
    const attendance_records = students.map(s => ({
      student_id: s.id, subject_id: parseInt(selectedSubject),
      date: selectedDate, status: records[s.id] || 'absent'
    }));
    try {
      await axios.post('/api/attendance', { attendance_records });
      alert('Attendance saved successfully!');
    } catch (err) {
      alert(err.response?.data?.error || 'Error saving attendance');
    } finally { setSaving(false); }
  };

  const statusColors = { present: '#dcfce7', absent: '#fee2e2', late: '#fef3c7', excused: '#dbeafe' };
  const statusText = { present: '✓ Present', absent: '✗ Absent', late: '⌛ Late', excused: '📋 Excused' };
  const canMark = user?.role === 'teacher' || user?.role === 'admin';

  return (
    <div>
      <div className="page-header">
        <div><h2>📋 Attendance Management</h2><p>Track and manage student attendance</p></div>
      </div>

      {canMark && (
        <>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header"><span className="card-title">Mark Attendance</span></div>
            <div className="card-body">
              <div className="grid grid-3" style={{ marginBottom: 16 }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Subject</label>
                  <select className="form-control" value={selectedSubject}
                    onChange={e => setSelectedSubject(e.target.value)}>
                    <option value="">Select subject...</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Date</label>
                  <input className="form-control" type="date" value={selectedDate}
                    onChange={e => setSelectedDate(e.target.value)} />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
                  <button className="btn btn-success btn-sm" onClick={() => markAll('present')}>✓ All Present</button>
                  <button className="btn btn-danger btn-sm" onClick={() => markAll('absent')}>✗ All Absent</button>
                </div>
              </div>

              {loading ? (
                <div className="spinner" style={{ margin: '20px auto' }}></div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>#</th><th>Student</th><th>Roll No</th><th>Present</th><th>Absent</th><th>Late</th><th>Excused</th></tr>
                    </thead>
                    <tbody>
                      {students.map((s, i) => (
                        <tr key={s.id} style={{ background: records[s.id] === 'present' ? '#f0fdf4' : records[s.id] === 'absent' ? '#fef2f2' : 'white' }}>
                          <td>{i+1}</td>
                          <td style={{ fontWeight: 600 }}>{s.full_name}</td>
                          <td><span className="badge badge-gray">{s.roll_number}</span></td>
                          {['present','absent','late','excused'].map(status => (
                            <td key={status}>
                              <input type="radio" name={`att_${s.id}`} value={status}
                                checked={records[s.id] === status}
                                onChange={() => setRecords(p => ({ ...p, [s.id]: status }))} />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {students.length === 0 && (
                    <div className="empty-state"><div className="empty-icon">📋</div><p>No students found</p></div>
                  )}
                </div>
              )}

              {students.length > 0 && (
                <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end', gap: 8, alignItems: 'center' }}>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    Present: <strong style={{ color: 'var(--success)' }}>{Object.values(records).filter(s=>s==='present').length}</strong> /
                    Absent: <strong style={{ color: 'var(--danger)' }}>{Object.values(records).filter(s=>s==='absent').length}</strong>
                  </div>
                  <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                    {saving ? 'Saving...' : '💾 Save Attendance'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Recent attendance table */}
          <div className="card">
            <div className="card-header"><span className="card-title">📊 Recent Attendance — {selectedDate}</span></div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Student</th><th>Status</th></tr></thead>
                <tbody>
                  {attendance.map(a => (
                    <tr key={a.id}>
                      <td style={{ fontWeight: 600 }}>{a.student_name}</td>
                      <td>
                        <span className="badge" style={{ background: statusColors[a.status], color: '#333' }}>
                          {statusText[a.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {!canMark && (
        <div className="card">
          <div className="card-header"><span className="card-title">📊 Your Attendance Summary</span></div>
          <div className="card-body">
            <div className="alert alert-info">
              📋 Your attendance records are tracked by your teachers. View your detailed attendance in your student profile.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
