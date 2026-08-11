import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const NAV = {
  admin: [
    { to: '/dashboard', icon: '🏠', label: 'Dashboard' },
    { to: '/students', icon: '🎓', label: 'Students' },
    { to: '/teachers', icon: '👩‍🏫', label: 'Teachers' },
    { to: '/attendance', icon: '📋', label: 'Attendance' },
    { to: '/marks', icon: '📝', label: 'Marks' },
    { to: '/fees', icon: '💰', label: 'Fee Management' },
    { to: '/messages', icon: '💬', label: 'Messages' },
    { to: '/assignments', icon: '📚', label: 'Assignments' },
    { to: '/announcements', icon: '📢', label: 'Announcements' },
    { to: '/ptm', icon: '📅', label: 'PTM Schedule' },
    { to: '/analytics', icon: '📊', label: 'Analytics' },
    { to: '/leaderboard', icon: '⭐', label: 'Leaderboard' },
    { to: '/admin', icon: '⚙️', label: 'Admin Panel' },
  ],
  teacher: [
    { to: '/dashboard', icon: '🏠', label: 'Dashboard' },
    { to: '/students', icon: '🎓', label: 'Students' },
    { to: '/attendance', icon: '📋', label: 'Attendance' },
    { to: '/fees', icon: '💰', label: 'Fees' },
    { to: '/messages', icon: '💬', label: 'Messages' },
    { to: '/assignments', icon: '📚', label: 'Assignments' },
    { to: '/announcements', icon: '📢', label: 'Announcements' },
    { to: '/ptm', icon: '📅', label: 'PTM Schedule' },
    { to: '/analytics', icon: '📊', label: 'Analytics' },
    { to: '/leaderboard', icon: '⭐', label: 'Leaderboard' },
  ],
  student: [
    { to: '/dashboard', icon: '🏠', label: 'Dashboard' },
    { to: '/analytics', icon: '📊', label: 'My Performance' },
    { to: '/attendance', icon: '📋', label: 'Attendance' },
    { to: '/fees', icon: '💰', label: 'Fee Status' },
    { to: '/messages', icon: '💬', label: 'Messages' },
    { to: '/assignments', icon: '📚', label: 'Assignments' },
    { to: '/announcements', icon: '📢', label: 'Announcements' },
    { to: '/leaderboard', icon: '⭐', label: 'Leaderboard' },
  ],
  parent: [
    { to: '/dashboard', icon: '🏠', label: 'Dashboard' },
    { to: '/analytics', icon: '📊', label: 'Ward Performance' },
    { to: '/attendance', icon: '📋', label: 'Attendance' },
    { to: '/fees', icon: '💰', label: 'Fee Status' },
    { to: '/messages', icon: '💬', label: 'Messages' },
    { to: '/announcements', icon: '📢', label: 'Announcements' },
    { to: '/ptm', icon: '📅', label: 'Book PTM' },
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get('/api/notifications');
      setNotifications(res.data);
    } catch {}
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifications.filter(n => !n.is_read).length;
  const navItems = NAV[user?.role] || [];

  const markRead = async (id) => {
    try {
      await axios.patch(`/api/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await axios.patch('/api/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch {}
  };

  const getInitials = (name) => name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';
  const typeColor = { fee_due: '#ef4444', attendance_low: '#f59e0b', assignment: '#3b82f6', general: '#10b981' };

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>Edu<span>Connect</span></h1>
          <p>CRM Portal</p>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-user">
          <div className="sidebar-user-info">
            <div className="user-avatar-sm">{getInitials(user?.full_name)}</div>
            <div className="sidebar-user-text">
              <p>{user?.full_name}</p>
              <p>{user?.role}</p>
            </div>
          </div>
          <button onClick={() => { logout(); navigate('/login'); }}
            className="nav-item" style={{ marginTop: 8, color: '#ef4444', width: '100%' }}>
            <span className="nav-icon">🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="main-content">
        <header className="header">
          <div className="header-title">EduConnect CRM</div>
          <div className="header-right">
            <div style={{ position: 'relative' }}>
              <button className="notif-btn" onClick={() => setShowNotif(p => !p)}>
                🔔
                {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
              </button>
              {showNotif && (
                <div className="notif-panel">
                  <div className="notif-panel-header">
                    <h4>Notifications</h4>
                    {unreadCount > 0 && (
                      <button onClick={markAllRead} style={{ fontSize: 11, color: 'var(--primary)', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 600 }}>
                        Mark all read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                      No notifications
                    </div>
                  ) : (
                    notifications.slice(0, 8).map(n => (
                      <div key={n.id} className={`notif-item${!n.is_read ? ' unread' : ''}`}
                        onClick={() => markRead(n.id)}>
                        <div className="flex-center gap-2">
                          <div className="notif-type-dot" style={{ background: typeColor[n.type] || '#94a3b8' }}></div>
                          <div>
                            <div className="notif-item-title">{n.title}</div>
                            <div className="notif-item-msg">{n.message}</div>
                            <div className="notif-item-time">{new Date(n.created_at).toLocaleDateString()}</div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
            <div className="user-avatar-sm">{getInitials(user?.full_name)}</div>
          </div>
        </header>

        <main className="page-content" onClick={() => showNotif && setShowNotif(false)}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
