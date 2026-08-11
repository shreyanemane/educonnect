import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Leaderboard() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/students/stats/leaderboard').then(r => { setStudents(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  const medals = ['🥇', '🥈', '🥉'];
  const starRating = (avg) => {
    if (avg >= 90) return '⭐⭐⭐⭐⭐';
    if (avg >= 80) return '⭐⭐⭐⭐';
    if (avg >= 70) return '⭐⭐⭐';
    if (avg >= 60) return '⭐⭐';
    return '⭐';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>⭐ Student Leaderboard</h2>
          <p>Ranked by overall academic performance</p>
        </div>
      </div>

      {/* Top 3 podium */}
      {students.length >= 3 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-body">
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 24, padding: '20px 0' }}>
              {[1, 0, 2].map(idx => {
                const s = students[idx];
                const heights = ['140px', '180px', '120px'];
                return (
                  <div key={idx} style={{ textAlign: 'center', width: 140 }}>
                    <div style={{ fontSize: 32 }}>{medals[idx]}</div>
                    <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{s?.full_name?.split(' ')[0]}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>{s?.avg_marks}% avg</div>
                    <div style={{
                      height: heights[idx],
                      background: idx === 1 ? 'var(--primary)' : idx === 0 ? '#94a3b8' : '#cd7f32',
                      borderRadius: '8px 8px 0 0',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'white', fontWeight: 800, fontSize: 24
                    }}>
                      #{idx + 1}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header"><span className="card-title">📋 Full Rankings</span></div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Rank</th><th>Student</th><th>Class</th><th>Avg Marks</th><th>Stars</th><th>Performance</th></tr>
            </thead>
            <tbody>
              {students.map((s, i) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 700, color: i < 3 ? 'var(--primary)' : 'var(--text-muted)', fontSize: 16 }}>
                    {medals[i] || `#${i + 1}`}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{s.full_name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Roll #{s.roll_number}</div>
                  </td>
                  <td><span className="badge badge-blue">{s.class}-{s.section}</span></td>
                  <td style={{ fontWeight: 700, fontSize: 16 }}>{s.avg_marks || '—'}%</td>
                  <td className="star-rank">{s.avg_marks ? starRating(s.avg_marks) : '—'}</td>
                  <td>
                    <div className="progress-bar-wrap" style={{ width: 120 }}>
                      <div className="progress-bar-fill" style={{
                        width: `${s.avg_marks || 0}%`,
                        background: s.avg_marks >= 75 ? '#10b981' : s.avg_marks >= 50 ? '#f59e0b' : '#ef4444'
                      }} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
