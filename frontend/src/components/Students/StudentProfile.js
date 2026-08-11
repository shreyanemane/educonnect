import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

export default function StudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    axios.get(`/api/students/${id}`).then(r => { setData(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;
  if (!data) return <div>Student not found</div>;

  const { profile, marks, attendance, fees, recentMessages } = data;
  const avgMarks = marks.length ? (marks.reduce((s, m) => s + parseFloat(m.marks_obtained), 0) / marks.length).toFixed(1) : 0;
  const overallAttendance = attendance.length ? (attendance.reduce((s, a) => s + parseFloat(a.percentage), 0) / attendance.length).toFixed(1) : 0;
  const pendingFees = fees.filter(f => ['pending', 'overdue'].includes(f.status)).length;

  // Radar chart data
  const subjectAvg = {};
  marks.forEach(m => {
    if (!subjectAvg[m.subject_name]) subjectAvg[m.subject_name] = [];
    subjectAvg[m.subject_name].push(parseFloat(m.marks_obtained));
  });
  const radarData = Object.entries(subjectAvg).map(([name, vals]) => ({
    subject: name.slice(0, 7), marks: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length)
  }));

  const feeStatusColor = { paid: 'badge-green', pending: 'badge-yellow', overdue: 'badge-red', partial: 'badge-blue' };

  return (
    <div>
      <div className="page-header">
        <div className="flex-center gap-3">
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/students')}>← Back</button>
          <div>
            <h2>👤 Student Profile — 360° View</h2>
            <p>CRM complete profile for {profile.full_name}</p>
          </div>
        </div>
      </div>

      {/* Profile Header Card */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body">
          <div className="flex-between">
            <div className="flex-center gap-3">
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 24, fontWeight: 700 }}>
                {profile.full_name?.split(' ').map(w=>w[0]).join('').slice(0,2)}
              </div>
              <div>
                <h3 style={{ fontSize: 20, fontWeight: 700 }}>{profile.full_name}</h3>
                <div className="flex-center gap-2" style={{ marginTop: 6 }}>
                  <span className="badge badge-blue">{profile.student_id}</span>
                  <span className="badge badge-gray">Class {profile.class}-{profile.section}</span>
                  <span className="badge badge-purple">Roll #{profile.roll_number}</span>
                </div>
              </div>
            </div>
            <div className="grid grid-3" style={{ gap: 16, textAlign: 'center' }}>
              {[
                { label: 'Avg Marks', value: `${avgMarks}%`, icon: '📝', color: '#4f46e5' },
                { label: 'Attendance', value: `${overallAttendance}%`, icon: '📋', color: overallAttendance >= 75 ? '#10b981' : '#ef4444' },
                { label: 'Fee Dues', value: pendingFees, icon: '💰', color: pendingFees > 0 ? '#f59e0b' : '#10b981' },
              ].map(s => (
                <div key={s.label} style={{ padding: '12px 20px', border: '1px solid var(--border)', borderRadius: 10, borderTop: `3px solid ${s.color}` }}>
                  <div style={{ fontSize: 22 }}>{s.icon}</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {['overview', 'marks', 'attendance', 'fees', 'messages'].map(t => (
          <button key={t} className={`tab-btn${tab === t ? ' active' : ''}`}
            onClick={() => setTab(t)}>
            {{ overview: '📊 Overview', marks: '📝 Marks', attendance: '📋 Attendance', fees: '💰 Fees', messages: '💬 Messages' }[t]}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-2" style={{ gap: 20 }}>
          <div className="card">
            <div className="card-header"><span className="card-title">📊 Subject Performance Radar</span></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={250}>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
                  <Radar dataKey="marks" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><span className="card-title">📋 Attendance by Subject</span></div>
            <div className="card-body" style={{ padding: 0 }}>
              {attendance.map(a => (
                <div key={a.subject_name} style={{ padding: '14px 20px', borderBottom: '1px solid #f1f5f9' }}>
                  <div className="flex-between" style={{ marginBottom: 8 }}>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{a.subject_name}</span>
                    <span className={parseFloat(a.percentage) >= 75 ? 'pct-good' : 'pct-bad'}>
                      {a.percentage}%
                    </span>
                  </div>
                  <div className="progress-bar-wrap">
                    <div className="progress-bar-fill"
                      style={{ width: `${a.percentage}%`, background: parseFloat(a.percentage) >= 75 ? '#10b981' : '#ef4444' }} />
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                    {a.present}/{a.total} classes
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'marks' && (
        <div className="card">
          <div className="card-header"><span className="card-title">📝 Marks History</span></div>
          <div className="card-body" style={{ padding: 0 }}>
            <table>
              <thead>
                <tr><th>Subject</th><th>Exam Type</th><th>Marks</th><th>Max</th><th>Percentage</th><th>Date</th></tr>
              </thead>
              <tbody>
                {marks.map(m => {
                  const pct = ((m.marks_obtained / m.max_marks) * 100).toFixed(1);
                  return (
                    <tr key={m.id}>
                      <td style={{ fontWeight: 600 }}>{m.subject_name}</td>
                      <td><span className="badge badge-blue">{m.exam_type.replace('_', ' ')}</span></td>
                      <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{m.marks_obtained}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{m.max_marks}</td>
                      <td><span className={`badge ${pct >= 75 ? 'badge-green' : pct >= 50 ? 'badge-yellow' : 'badge-red'}`}>{pct}%</span></td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{m.exam_date ? new Date(m.exam_date).toLocaleDateString() : '-'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'attendance' && (
        <div className="card">
          <div className="card-header"><span className="card-title">📋 Attendance Summary</span></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Subject</th><th>Total</th><th>Present</th><th>Absent</th><th>Percentage</th><th>Status</th></tr></thead>
              <tbody>
                {attendance.map(a => (
                  <tr key={a.subject_name}>
                    <td style={{ fontWeight: 600 }}>{a.subject_name}</td>
                    <td>{a.total}</td>
                    <td style={{ color: 'var(--success)' }}>{a.present}</td>
                    <td style={{ color: 'var(--danger)' }}>{a.absent}</td>
                    <td><strong className={parseFloat(a.percentage) >= 75 ? 'pct-good' : 'pct-bad'}>{a.percentage}%</strong></td>
                    <td>
                      <span className={`badge ${parseFloat(a.percentage) >= 75 ? 'badge-green' : 'badge-red'}`}>
                        {parseFloat(a.percentage) >= 75 ? '✓ Good' : '⚠ Low'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'fees' && (
        <div className="card">
          <div className="card-header"><span className="card-title">💰 Fee Status</span></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Fee Type</th><th>Amount</th><th>Due Date</th><th>Year</th><th>Status</th></tr></thead>
              <tbody>
                {fees.map(f => (
                  <tr key={f.id}>
                    <td style={{ fontWeight: 600, textTransform: 'capitalize' }}>{f.fee_type}</td>
                    <td style={{ fontWeight: 700 }}>₹{parseFloat(f.amount).toLocaleString()}</td>
                    <td>{new Date(f.due_date).toLocaleDateString()}</td>
                    <td>{f.academic_year}</td>
                    <td><span className={`badge ${feeStatusColor[f.status]}`}>{f.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'messages' && (
        <div className="card">
          <div className="card-header"><span className="card-title">💬 Recent Communication</span></div>
          <div className="card-body" style={{ padding: 0 }}>
            {recentMessages.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">💬</div><p>No messages</p></div>
            ) : (
              recentMessages.map(m => (
                <div key={m.id} style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9' }}>
                  <div className="flex-between">
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{m.subject || 'No Subject'}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{new Date(m.created_at).toLocaleDateString()}</span>
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 4 }}>{m.body.slice(0, 100)}...</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>From: {m.sender_name}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
