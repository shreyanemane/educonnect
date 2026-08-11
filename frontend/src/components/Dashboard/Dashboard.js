import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/api/dashboard').then(res => { setData(res.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  const stats = data?.stats || {};
  const notifications = data?.notifications || [];
  const announcements = data?.announcements || [];

  const roleCards = {
    admin: [
      { label: 'Total Students', value: stats.total_students || 0, icon: '🎓', color: 'blue' },
      { label: 'Total Teachers', value: stats.total_teachers || 0, icon: '👩‍🏫', color: 'green' },
      { label: 'Pending Fees', value: stats.pending_fees || 0, icon: '💰', color: 'orange' },
      { label: 'Unread Messages', value: stats.unread_messages || 0, icon: '💬', color: 'red' },
    ],
    teacher: [
      { label: 'My Subjects', value: stats.subjects || 0, icon: '📚', color: 'blue' },
      { label: 'Unread Messages', value: stats.unread_messages || 0, icon: '💬', color: 'green' },
      { label: 'Upcoming PTMs', value: stats.upcoming_ptm || 0, icon: '📅', color: 'orange' },
    ],
    student: [
      { label: 'Average Marks', value: `${stats.avg_marks || 0}%`, icon: '📝', color: 'blue' },
      { label: 'Attendance', value: `${stats.attendance_pct || 0}%`, icon: '📋',
        color: stats.attendance_pct >= 75 ? 'green' : 'red' },
      { label: 'Pending Fees', value: stats.pending_fees || 0, icon: '💰', color: 'orange' },
    ],
    parent: [
      { label: 'Average Marks', value: `${stats.avg_marks || 0}%`, icon: '📝', color: 'blue' },
      { label: 'Attendance', value: `${stats.attendance_pct || 0}%`, icon: '📋', color: 'green' },
      { label: 'Pending Fees', value: stats.pending_fees || 0, icon: '💰', color: 'orange' },
    ],
  };

  const cards = roleCards[user?.role] || [];
  const typeIcon = { fee_due: '💰', attendance_low: '⚠️', assignment: '📚', general: '🔔' };
  const typeBadge = { fee_due: 'badge-red', attendance_low: 'badge-yellow', assignment: 'badge-blue', general: 'badge-green' };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Welcome back, {user?.full_name?.split(' ')[0]} 👋</h2>
          <p>Here's what's happening today — {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        {user?.role === 'student' && (
          <button className="btn btn-primary" onClick={() => navigate(`/analytics`)}>
            📊 View My Performance
          </button>
        )}
      </div>

      {/* Stat Cards */}
      <div className={`grid grid-${cards.length} mb-4`} style={{ marginBottom: 24 }}>
        {cards.map(c => (
          <div key={c.label} className={`stat-card ${c.color}`}>
            <div className={`stat-icon ${c.color}`}>{c.icon}</div>
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-2" style={{ gap: 20 }}>
        {/* Notifications */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">🔔 Recent Alerts</span>
            <span className="badge badge-blue">{notifications.length} new</span>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {notifications.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">✅</div><p>All caught up!</p></div>
            ) : (
              notifications.map(n => (
                <div key={n.id} style={{ padding: '14px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 20 }}>{typeIcon[n.type] || '🔔'}</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{n.title}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 2 }}>{n.message}</div>
                    <span className={`badge ${typeBadge[n.type] || 'badge-gray'}`} style={{ marginTop: 6 }}>
                      {n.type?.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Announcements */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">📢 Announcements</span>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/announcements')}>View All</button>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {announcements.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">📭</div><p>No announcements</p></div>
            ) : (
              announcements.map(a => (
                <div key={a.id} style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{a.title}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginBottom: 8 }}>{a.content}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      By {a.posted_by_name} · {new Date(a.created_at).toLocaleDateString()}
                    </span>
                    <span className={`badge ${a.target_role === 'all' ? 'badge-purple' : 'badge-blue'}`}>
                      {a.target_role}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card mt-4" style={{ marginTop: 20 }}>
        <div className="card-header"><span className="card-title">⚡ Quick Actions</span></div>
        <div className="card-body">
          <div className="grid grid-4">
            {[
              { label: 'Messages', icon: '💬', path: '/messages', color: '#4f46e5' },
              { label: 'Assignments', icon: '📚', path: '/assignments', color: '#0ea5e9' },
              { label: 'Attendance', icon: '📋', path: '/attendance', color: '#10b981' },
              { label: 'Fees', icon: '💰', path: '/fees', color: '#f59e0b' },
            ].map(q => (
              <button key={q.label} onClick={() => navigate(q.path)}
                style={{ padding: '16px', border: '1.5px solid var(--border)', borderRadius: 10, background: 'white',
                  cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                  transition: 'all 0.2s', fontWeight: 600, fontSize: 13 }}
                onMouseOver={e => e.currentTarget.style.borderColor = q.color}
                onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                <span style={{ fontSize: 28 }}>{q.icon}</span>
                {q.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
