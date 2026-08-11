# 🎓 EduConnect CRM — College Student Management System

A full-stack CRM web application for college student data management.

---

## 🔧 Tech Stack
- **Frontend**: React 18, React Router, Recharts, Axios
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **Auth**: JWT (JSON Web Tokens)

---

## 📁 Project Structure
```
educonnect/
├── frontend/          # React app
│   ├── public/
│   └── src/
│       ├── components/
│       │   ├── Auth/          # Login
│       │   ├── Common/        # Layout, Sidebar, Header
│       │   ├── Dashboard/     # Role-based dashboard
│       │   ├── Students/      # Student list + 360° profile + Leaderboard
│       │   ├── Teachers/      # Teacher management
│       │   ├── Messages/      # CRM Communication inbox/sent
│       │   ├── Attendance/    # Mark & track attendance
│       │   ├── Fees/          # Fee tracking & payment
│       │   ├── Analytics/     # Charts & performance analysis
│       │   ├── Assignments/   # Assignment upload & tracking
│       │   ├── Announcements/ # School notices
│       │   ├── PTM/           # Parent-Teacher Meeting scheduling
│       │   └── Admin/         # Admin panel
│       ├── context/           # AuthContext (JWT management)
│       └── styles/            # Global CSS
├── backend/           # Express API
│   ├── routes/        # All REST API routes
│   ├── middleware/    # JWT auth middleware
│   ├── config/        # Database connection
│   └── server.js      # Entry point
└── database/
    └── schema.sql     # PostgreSQL schema + sample data
```

---

## 🚀 Setup Instructions

### Step 1: Database Setup (pgAdmin)
1. Open pgAdmin and connect to your PostgreSQL server
2. Create a new database named `educonnect`
3. Right-click the database → **Query Tool**
4. Open `database/schema.sql`, paste all content, click **Run (F5)**
5. You should see: *"EduConnect Database Setup Complete!"*

### Step 2: Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env — set your DB_PASSWORD and other values
npm install
npm run dev
# Backend runs on http://localhost:5000
```

### Step 3: Frontend Setup
```bash
cd frontend
npm install
npm start
# Frontend runs on http://localhost:3000
```

---

## 🔐 Login Credentials

| Role    | Username        | Password    |
|---------|----------------|-------------|
| Admin   | Admin          | Admin123    |
| Teacher | teacher_raj    | password    |
| Teacher | teacher_priya  | password    |
| Student | student_aarav  | password    |
| Student | student_nisha  | password    |
| Parent  | parent_mehta   | password    |

> Note: The bcrypt hash in the SQL file corresponds to `password`. Admin uses special plaintext check.

---

## 📊 Features

### CRM Core
- ✅ 360° Student Profile (marks + attendance + fees + messages)
- ✅ Role-Based Dashboards (Admin / Teacher / Student / Parent)
- ✅ Messaging System (Inbox + Sent + Compose)
- ✅ Smart Notifications (fee due, low attendance, assignments)

### Academic
- ✅ Attendance Marking with auto low-attendance alerts
- ✅ Marks Entry with performance drop detection
- ✅ Analytics Dashboard (Bar, Radar, Line charts)
- ✅ Weak Subject Detection with suggestions
- ✅ Student Leaderboard with Star Ratings

### Management
- ✅ Fee Management (add fees, record payments, overdue tracking)
- ✅ Assignment Module (create, view, track status)
- ✅ Announcements (role-targeted posts)
- ✅ PTM Scheduling (book slots, manage meetings)
- ✅ Admin Panel (manage students, teachers, system)

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | Login |
| GET | /api/dashboard | Role-based dashboard stats |
| GET | /api/students | All students |
| GET | /api/students/:id | Student 360° profile |
| GET | /api/students/stats/leaderboard | Student rankings |
| POST | /api/attendance | Mark attendance (bulk) |
| GET | /api/marks/analytics/:id | Performance analytics |
| POST | /api/marks | Add marks |
| GET | /api/fees | All fees |
| POST | /api/fees/:id/pay | Record payment |
| GET | /api/messages/inbox | Inbox |
| POST | /api/messages | Send message |
| GET | /api/notifications | User notifications |
| GET | /api/announcements | Announcements |
| GET | /api/ptm | PTM schedules |
| POST | /api/ptm | Book PTM slot |

---

## ⚙️ Environment Variables (backend/.env)
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=educonnect
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=educonnect_super_secret_jwt_key_2024
JWT_EXPIRES_IN=7d
PORT=5000
```
