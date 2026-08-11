import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

export default function Messages() {
  const { user } = useAuth();
  const [inbox, setInbox] = useState([]);
  const [sent, setSent] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [tab, setTab] = useState('inbox');
  const [showCompose, setShowCompose] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ receiver_id: '', subject: '', body: '' });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [inboxR, sentR, contactsR] = await Promise.all([
        axios.get('/api/messages/inbox'),
        axios.get('/api/messages/sent'),
        axios.get('/api/messages/contacts'),
      ]);
      setInbox(inboxR.data); setSent(sentR.data); setContacts(contactsR.data);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/messages', form);
      setShowCompose(false);
      setForm({ receiver_id: '', subject: '', body: '' });
      load();
    } catch (err) { alert(err.response?.data?.error || 'Error sending message'); }
  };

  const handleOpen = async (msg) => {
    setSelected(msg);
    if (!msg.is_read && tab === 'inbox') {
      try { await axios.patch(`/api/messages/${msg.id}/read`); load(); } catch {}
    }
  };

  const roleColors = { admin: '#4f46e5', teacher: '#0ea5e9', student: '#10b981', parent: '#f59e0b' };
  const messages = tab === 'inbox' ? inbox : sent;
  const nameKey = tab === 'inbox' ? 'sender_name' : 'receiver_name';

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <div><h2>💬 Messages</h2><p>Communication center</p></div>
        <button className="btn btn-primary" onClick={() => setShowCompose(true)}>✏️ Compose</button>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '280px 1fr', gap: 20 }}>
        {/* Left panel */}
        <div className="card" style={{ overflow: 'hidden' }}>
          <div className="tabs" style={{ padding: '0 8px', marginBottom: 0, borderBottom: '1px solid var(--border)' }}>
            <button className={`tab-btn${tab === 'inbox' ? ' active' : ''}`} onClick={() => setTab('inbox')}>
              📥 Inbox <span className="badge badge-blue" style={{ marginLeft: 4 }}>{inbox.filter(m => !m.is_read).length}</span>
            </button>
            <button className={`tab-btn${tab === 'sent' ? ' active' : ''}`} onClick={() => setTab('sent')}>📤 Sent</button>
          </div>
          <div style={{ overflow: 'auto' }}>
            {messages.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">📭</div><p>No messages</p></div>
            ) : (
              messages.map(m => (
                <div key={m.id}
                  onClick={() => handleOpen(m)}
                  style={{
                    padding: '14px 16px', borderBottom: '1px solid #f1f5f9', cursor: 'pointer',
                    background: selected?.id === m.id ? '#f5f3ff' : !m.is_read && tab === 'inbox' ? '#f8faff' : 'white',
                    transition: 'background 0.15s'
                  }}>
                  <div className="flex-between">
                    <span style={{ fontWeight: !m.is_read && tab === 'inbox' ? 700 : 500, fontSize: 13 }}>
                      {m[nameKey]}
                    </span>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                      {new Date(m.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {m.subject || m.body?.slice(0, 40)}
                  </div>
                  {!m.is_read && tab === 'inbox' && (
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--primary)', marginTop: 6 }} />
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right panel */}
        <div className="card">
          {selected ? (
            <div>
              <div className="card-header">
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{selected.subject || '(No Subject)'}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                    {tab === 'inbox' ? `From: ${selected.sender_name}` : `To: ${selected.receiver_name}`} •
                    {new Date(selected.created_at).toLocaleString()}
                  </div>
                </div>
                <button className="btn btn-secondary btn-sm"
                  onClick={() => setForm({ receiver_id: selected.sender_id, subject: `Re: ${selected.subject}`, body: '' }) || setShowCompose(true)}>
                  ↩ Reply
                </button>
              </div>
              <div className="card-body">
                <p style={{ lineHeight: 1.8, color: 'var(--text-primary)', fontSize: 14 }}>{selected.body}</p>
              </div>
            </div>
          ) : (
            <div className="loading-container" style={{ flexDirection: 'column', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>💬</div>
              <p>Select a message to read</p>
            </div>
          )}
        </div>
      </div>

      {showCompose && (
        <div className="modal-overlay" onClick={() => setShowCompose(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>✏️ New Message</h3>
              <button className="modal-close" onClick={() => setShowCompose(false)}>✕</button>
            </div>
            <form onSubmit={handleSend}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">To</label>
                  <select className="form-control" value={form.receiver_id}
                    onChange={e => setForm(p => ({ ...p, receiver_id: e.target.value }))} required>
                    <option value="">Select recipient...</option>
                    {contacts.map(c => (
                      <option key={c.id} value={c.id}>{c.full_name} ({c.role})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <input className="form-control" value={form.subject}
                    onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} placeholder="Subject line..." />
                </div>
                <div className="form-group">
                  <label className="form-label">Message</label>
                  <textarea className="form-control" rows={5} value={form.body}
                    onChange={e => setForm(p => ({ ...p, body: e.target.value }))}
                    placeholder="Write your message..." required style={{ resize: 'vertical' }} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCompose(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">📤 Send</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
