import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';

export default function Analytics() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.role === 'admin' || user?.role === 'teacher') {
      axios.get('/api/students').then(r => setStudents(r.data)).catch(() => {});
    } else {
      // Auto-load for student
      axios.get('/api/dashboard').then(res => {
        const sid = res.data.stats.student_id;
        if (sid) { setSelectedStudent(sid); loadAnalytics(sid); }
      }).catch(() => {});
    }
  }, [user]);

  const loadAnalytics = async (sid) => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/marks/analytics/${sid}`);
      setAnalytics(res.data);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => {
    if (selectedStudent) loadAnalytics(selectedStudent);
  }, [selectedStudent]);

  const COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const getWeakSubjects = () => {
    if (!analytics) return [];
    const subjectAvg = {};
    analytics.bySubject.forEach(item => {
      if (!subjectAvg[item.name]) subjectAvg[item.name] = [];
      subjectAvg[item.name].push(parseFloat(item.avg));
    });
    return Object.entries(subjectAvg)
      .map(([name, vals]) => ({ name, avg: (vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(1) }))
      .filter(s => parseFloat(s.avg) < 60);
  };

  const barData = analytics?.bySubject?.reduce((acc, item) => {
    const existing = acc.find(a => a.subject === item.name);
    if (existing) existing[item.exam_type] = parseFloat(item.avg);
    else acc.push({ subject: item.name.slice(0,8), [item.exam_type]: parseFloat(item.avg) });
    return acc;
  }, []) || [];

  const radarData = analytics?.bySubject?.map(item => ({
    subject: item.name.slice(0,6), value: parseFloat(item.avg)
  })) || [];

  const weakSubjects = getWeakSubjects();

  return (
    <div>
      <div className="page-header">
        <div><h2>📊 Performance Analytics</h2><p>Detailed academic performance analysis</p></div>
        {(user?.role === 'admin' || user?.role === 'teacher') && (
          <select className="form-control" style={{ width: 220 }} value={selectedStudent}
            onChange={e => setSelectedStudent(e.target.value)}>
            <option value="">Select student...</option>
            {students.map(s => <option key={s.id} value={s.id}>{s.full_name}</option>)}
          </select>
        )}
      </div>

      {!selectedStudent && (user?.role === 'admin' || user?.role === 'teacher') && (
        <div className="card">
          <div className="card-body">
            <div className="empty-state"><div className="empty-icon">📊</div><p>Select a student to view analytics</p></div>
          </div>
        </div>
      )}

      {loading && <div className="loading-container"><div className="spinner"></div></div>}

      {analytics && !loading && (
        <>
          {weakSubjects.length > 0 && (
            <div className="alert alert-warning" style={{ marginBottom: 20 }}>
              ⚠️ <strong>Needs Improvement:</strong> {weakSubjects.map(s => `${s.name} (${s.avg}%)`).join(', ')}
              <div style={{ marginTop: 6, fontSize: 12 }}>
                💡 Suggestion: Schedule additional practice sessions for these subjects.
              </div>
            </div>
          )}

          <div className="grid grid-2" style={{ gap: 20, marginBottom: 20 }}>
            <div className="card">
              <div className="card-header"><span className="card-title">📊 Marks by Subject & Exam Type</span></div>
              <div className="card-body">
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={barData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="unit_test" name="Unit Test" fill="#4f46e5" radius={[3,3,0,0]} />
                    <Bar dataKey="midterm" name="Midterm" fill="#0ea5e9" radius={[3,3,0,0]} />
                    <Bar dataKey="final" name="Final" fill="#10b981" radius={[3,3,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div className="card-header"><span className="card-title">🕸 Subject Performance Radar</span></div>
              <div className="card-body">
                <ResponsiveContainer width="100%" height={260}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
                    <Radar dataKey="value" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.25} strokeWidth={2} />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header"><span className="card-title">📈 Performance Trend</span></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={analytics.trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="exam_date" tickFormatter={d => d ? new Date(d).toLocaleDateString('en-IN', { month:'short', day:'numeric' }) : ''} tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(value) => [`${value}%`, 'Marks']} />
                  <Legend />
                  <Line type="monotone" dataKey="marks_obtained" stroke="#4f46e5" strokeWidth={2} dot={{ r: 4 }} name="Marks" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <div className="card-header"><span className="card-title">📋 Detailed Marks Table</span></div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Subject</th><th>Exam Type</th><th>Avg Marks</th><th>Highest</th><th>Lowest</th><th>Grade</th></tr></thead>
                <tbody>
                  {analytics.bySubject.map((item, i) => {
                    const avg = parseFloat(item.avg);
                    const grade = avg >= 90 ? 'A+' : avg >= 80 ? 'A' : avg >= 70 ? 'B' : avg >= 60 ? 'C' : avg >= 50 ? 'D' : 'F';
                    const gradeBadge = avg >= 75 ? 'badge-green' : avg >= 50 ? 'badge-yellow' : 'badge-red';
                    return (
                      <tr key={i}>
                        <td style={{ fontWeight: 600 }}>{item.name}</td>
                        <td><span className="badge badge-blue">{item.exam_type?.replace('_',' ')}</span></td>
                        <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{item.avg}%</td>
                        <td style={{ color: 'var(--success)', fontWeight: 600 }}>{item.highest}%</td>
                        <td style={{ color: 'var(--danger)', fontWeight: 600 }}>{item.lowest}%</td>
                        <td><span className={`badge ${gradeBadge}`}>{grade}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
