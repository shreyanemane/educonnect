import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Auth/Login';
import Layout from './components/Common/Layout';
import Dashboard from './components/Dashboard/Dashboard';
import Students from './components/Students/Students';
import StudentProfile from './components/Students/StudentProfile';
import Teachers from './components/Teachers/Teachers';
import Attendance from './components/Attendance/Attendance';
import Fees from './components/Fees/Fees';
import Messages from './components/Messages/Messages';
import Assignments from './components/Assignments/Assignments';
import Announcements from './components/Announcements/Announcements';
import PTM from './components/PTM/PTM';
import Analytics from './components/Analytics/Analytics';
import AdminPanel from './components/Admin/AdminPanel';
import Leaderboard from './components/Students/Leaderboard';
import Marks from './components/Marks/Marks';

const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" />;
  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Navigate to="/dashboard" />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="students" element={<PrivateRoute roles={['admin','teacher']}><Students /></PrivateRoute>} />
        <Route path="students/:id" element={<StudentProfile />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="teachers" element={<PrivateRoute roles={['admin']}><Teachers /></PrivateRoute>} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="marks" element={<PrivateRoute roles={['admin','teacher']}><Marks /></PrivateRoute>} />
        <Route path="fees" element={<Fees />} />
        <Route path="messages" element={<Messages />} />
        <Route path="assignments" element={<Assignments />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="ptm" element={<PTM />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="admin" element={<PrivateRoute roles={['admin']}><AdminPanel /></PrivateRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
