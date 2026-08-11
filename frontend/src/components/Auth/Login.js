import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(username, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (u, p) => { setUsername(u); setPassword(p); };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <h1>Edu<span>Connect</span></h1>
          <p>College CRM &amp; Student Management System</p>
        </div>
        <h2 className="login-title">Welcome back</h2>
        <p className="login-subtitle">Sign in to your account to continue</p>

        {error && <div className="login-error">⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input className="form-control" type="text" value={username}
              onChange={e => setUsername(e.target.value)} placeholder="Enter your username" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-control" type="password" value={password}
              onChange={e => setPassword(e.target.value)} placeholder="Enter your password" required />
          </div>
          <button className="btn btn-primary btn-lg" type="submit"
            style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>

        <div className="demo-creds">
          <strong>🔑 Demo Credentials (click to fill)</strong>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {[
              { label: '👑 Admin', u: 'Admin', p: 'Admin123' },
              { label: '👩‍🏫 Teacher', u: 'teacher_raj', p: 'password' },
              { label: '🎓 Student', u: 'student_aarav', p: 'password' },
              { label: '👨‍👩‍👦 Parent', u: 'parent_mehta', p: 'password' },
            ].map(c => (
              <button key={c.u} onClick={() => quickLogin(c.u, c.p)}
                style={{ padding: '6px 8px', border: '1px solid #e2e8f0', borderRadius: 6,
                  background: 'white', cursor: 'pointer', fontSize: 11, fontWeight: 600 }}>
                {c.label}
              </button>
            ))}
          </div>
          <div style={{ marginTop: 8, fontSize: 11 }}>
            Note: Teacher/Student/Parent use password: <strong>password</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
