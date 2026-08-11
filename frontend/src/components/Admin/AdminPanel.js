import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function AdminPanel() {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/api/dashboard').then(r => { setStats(r.data.stats); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const actions = [
    { label: 'Manage Students', icon: '🎓', path: '/students', desc: 'Add, edit, view student profiles', color: '#4f46e5' },
    { label: 'Manage Teachers', icon: '👩‍🏫', path: '/teachers', desc: 'Add and manage faculty members', color: '#0ea5e9' },
    { label: 'Fee Management', icon: '💰', path: '/fees', desc: 'Track fees and record payments', color: '#10b981' },
    { label: 'Attendance', icon: '📋', path: '/attendance', desc: 'Mark and monitor attendance', color: '#f59e0b' },
    { label: 'Announcements', icon: '📢', path: '/announcements', desc: 'Post notices to all users', color: '#8b5cf6' },
    { label: 'Analytics', icon: '📊', path: '/analytics', desc: 'View detailed performance reports', color: '#ef4444' },
    { label: 'Leaderboard', icon: '⭐', path: '/leaderboard', desc: 'Student rankings and stars', color: '#f59e0b' },
    { label: 'PTM Schedule', icon: '📅', path: '/ptm', desc: 'Manage parent-teacher meetings', color: '#06b6d4' },
  ];

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <div><h2>⚙️ Admin Panel</h2><p>System administration and controls</p></div>
      </div>

      <div className="grid grid-4" style={{ marginBottom: 24 }}>
        {[
          { label: 'Students', value: stats.total_students || 0, icon: '🎓', color: 'blue' },
          { label: 'Teachers', value: stats.total_teachers || 0, icon: '👩‍🏫', color: 'green' },
          { label: 'Pending Fees', value: stats.pending_fees || 0, icon: '💰', color: 'orange' },
          { label: 'Messages', value: stats.unread_messages || 0, icon: '💬', color: 'red' },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">🛠 Admin Controls</span></div>
        <div className="card-body">
          <div className="grid grid-4" style={{ gap: 16 }}>
            {actions.map(a => (
              <button key={a.label} onClick={() => navigate(a.path)}
                style={{
                  padding: '20px 16px', border: `2px solid ${a.color}20`,
                  borderRadius: 12, background: `${a.color}08`,
                  cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s'
                }}
                onMouseOver={e => { e.currentTarget.style.background = `${a.color}15`; e.currentTarget.style.borderColor = a.color; }}
                onMouseOut={e => { e.currentTarget.style.background = `${a.color}08`; e.currentTarget.style.borderColor = `${a.color}20`; }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>{a.icon}</div>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4, color: a.color }}>{a.label}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{a.desc}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-header"><span className="card-title">ℹ️ System Information</span></div>
        <div className="card-body">
          <div className="grid grid-3">
            {[
              { label: 'System', value: 'EduConnect CRM v1.0' },
              { label: 'Database', value: 'PostgreSQL' },
              { label: 'Backend', value: 'Node.js + Express' },
              { label: 'Frontend', value: 'React 18' },
              { label: 'Auth', value: 'JWT Token Based' },
              { label: 'Status', value: '🟢 Online' },
            ].map(f => (
              <div key={f.label} style={{ padding: '12px 16px', border: '1px solid var(--border)', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>{f.label}</div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{f.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
