-- ============================================================
-- EduConnect CRM - PostgreSQL Database Schema
-- HOW TO USE: Open pgAdmin → Query Tool → Paste this → Run (F5)
-- ============================================================

DROP TABLE IF EXISTS ptm_schedules CASCADE;
DROP TABLE IF EXISTS assignment_submissions CASCADE;
DROP TABLE IF EXISTS assignments CASCADE;
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS fee_payments CASCADE;
DROP TABLE IF EXISTS fees CASCADE;
DROP TABLE IF EXISTS attendance CASCADE;
DROP TABLE IF EXISTS marks CASCADE;
DROP TABLE IF EXISTS student_subjects CASCADE;
DROP TABLE IF EXISTS subjects CASCADE;
DROP TABLE IF EXISTS parents CASCADE;
DROP TABLE IF EXISTS students CASCADE;
DROP TABLE IF EXISTS teachers CASCADE;
DROP TABLE IF EXISTS announcements CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin','teacher','student','parent')),
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20),
    full_name VARCHAR(100) NOT NULL,
    profile_image VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE teachers (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    employee_id VARCHAR(20) UNIQUE NOT NULL,
    department VARCHAR(100),
    qualification VARCHAR(100),
    joining_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE students (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    student_id VARCHAR(20) UNIQUE NOT NULL,
    roll_number VARCHAR(20),
    class VARCHAR(20),
    section VARCHAR(5),
    batch_year INTEGER,
    date_of_birth DATE,
    address TEXT,
    blood_group VARCHAR(5),
    admission_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE parents (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
    relation VARCHAR(20) CHECK (relation IN ('father','mother','guardian')),
    occupation VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE subjects (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    class VARCHAR(20),
    teacher_id INTEGER REFERENCES teachers(id) ON DELETE SET NULL,
    max_marks INTEGER DEFAULT 100,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE student_subjects (
    id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
    subject_id INTEGER REFERENCES subjects(id) ON DELETE CASCADE,
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(student_id, subject_id)
);

CREATE TABLE marks (
    id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
    subject_id INTEGER REFERENCES subjects(id) ON DELETE CASCADE,
    exam_type VARCHAR(50) NOT NULL,
    marks_obtained DECIMAL(5,2),
    max_marks DECIMAL(5,2) DEFAULT 100,
    exam_date DATE,
    remarks TEXT,
    entered_by INTEGER REFERENCES teachers(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE attendance (
    id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
    subject_id INTEGER REFERENCES subjects(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    status VARCHAR(10) NOT NULL CHECK (status IN ('present','absent','late','excused')),
    marked_by INTEGER REFERENCES teachers(id),
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(student_id, subject_id, date)
);

CREATE TABLE fees (
    id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
    fee_type VARCHAR(50) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    due_date DATE NOT NULL,
    academic_year VARCHAR(10),
    semester VARCHAR(20),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending','paid','overdue','partial')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE fee_payments (
    id SERIAL PRIMARY KEY,
    fee_id INTEGER REFERENCES fees(id) ON DELETE CASCADE,
    amount_paid DECIMAL(10,2) NOT NULL,
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    payment_method VARCHAR(30),
    transaction_id VARCHAR(100),
    received_by INTEGER REFERENCES users(id),
    remarks TEXT
);

CREATE TABLE messages (
    id SERIAL PRIMARY KEY,
    sender_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    receiver_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    subject VARCHAR(200),
    body TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    parent_message_id INTEGER REFERENCES messages(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50),
    is_read BOOLEAN DEFAULT FALSE,
    related_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE announcements (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    posted_by INTEGER REFERENCES users(id),
    target_role VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP
);

CREATE TABLE assignments (
    id SERIAL PRIMARY KEY,
    subject_id INTEGER REFERENCES subjects(id) ON DELETE CASCADE,
    teacher_id INTEGER REFERENCES teachers(id),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    due_date DATE NOT NULL,
    max_marks INTEGER DEFAULT 10,
    file_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE assignment_submissions (
    id SERIAL PRIMARY KEY,
    assignment_id INTEGER REFERENCES assignments(id) ON DELETE CASCADE,
    student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    file_url VARCHAR(255),
    marks_obtained DECIMAL(5,2),
    feedback TEXT,
    status VARCHAR(20) DEFAULT 'submitted' CHECK (status IN ('submitted','graded','late','missing')),
    UNIQUE(assignment_id, student_id)
);

CREATE TABLE ptm_schedules (
    id SERIAL PRIMARY KEY,
    teacher_id INTEGER REFERENCES teachers(id) ON DELETE CASCADE,
    student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
    parent_id INTEGER REFERENCES parents(id) ON DELETE CASCADE,
    scheduled_date DATE NOT NULL,
    time_slot VARCHAR(20) NOT NULL,
    status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled','completed','cancelled','no_show')),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_students_user ON students(user_id);
CREATE INDEX idx_teachers_user ON teachers(user_id);
CREATE INDEX idx_marks_student ON marks(student_id);
CREATE INDEX idx_attendance_student ON attendance(student_id);
CREATE INDEX idx_fees_student ON fees(student_id);
CREATE INDEX idx_messages_receiver ON messages(receiver_id);
CREATE INDEX idx_notifs_user ON notifications(user_id);

-- ============================================================
-- SAMPLE DATA
-- NOTE: All sample passwords use bcrypt hash of 'password'
-- Admin login: username=Admin, password=Admin123 (plain check)
-- Others: use 'password' as password
-- ============================================================

INSERT INTO users (username, password_hash, role, email, full_name) VALUES
('Admin','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','admin','admin@educonnect.com','System Administrator'),
('teacher_raj','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','teacher','raj@educonnect.com','Rajesh Kumar'),
('teacher_priya','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','teacher','priya@educonnect.com','Priya Sharma'),
('teacher_amit','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','teacher','amit@educonnect.com','Amit Singh'),
('student_aarav','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','student','aarav@student.com','Aarav Mehta'),
('student_nisha','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','student','nisha@student.com','Nisha Patel'),
('student_rohan','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','student','rohan@student.com','Rohan Verma'),
('student_ananya','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','student','ananya@student.com','Ananya Gupta'),
('student_karan','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','student','karan@student.com','Karan Joshi'),
('parent_mehta','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','parent','mehta@email.com','Suresh Mehta'),
('parent_patel','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','parent','patel@email.com','Rekha Patel');

INSERT INTO teachers (user_id, employee_id, department, qualification) VALUES
(2,'EMP001','Mathematics','M.Sc Mathematics'),
(3,'EMP002','Science','M.Sc Physics'),
(4,'EMP003','English','M.A English');

INSERT INTO students (user_id, student_id, roll_number, class, section, batch_year, admission_date) VALUES
(5,'STU001','101','FY','A',2023,'2023-07-01'),
(6,'STU002','102','FY','A',2023,'2023-07-01'),
(7,'STU003','103','FY','B',2023,'2023-07-01'),
(8,'STU004','104','FY','B',2023,'2023-07-01'),
(9,'STU005','105','FY','A',2023,'2023-07-01');

INSERT INTO parents (user_id, student_id, relation) VALUES
(10,1,'father'),(11,2,'mother');

INSERT INTO subjects (name, code, class, teacher_id, max_marks) VALUES
('Mathematics','MATH101','FY',1,100),
('Physics','PHY101','FY',2,100),
('Chemistry','CHEM101','FY',2,100),
('English','ENG101','FY',3,100),
('Computer Science','CS101','FY',1,100);

INSERT INTO student_subjects (student_id, subject_id) VALUES
(1,1),(1,2),(1,3),(1,4),(1,5),
(2,1),(2,2),(2,3),(2,4),(2,5),
(3,1),(3,2),(3,3),(3,4),(3,5),
(4,1),(4,2),(4,3),(4,4),(4,5),
(5,1),(5,2),(5,3),(5,4),(5,5);

INSERT INTO marks (student_id, subject_id, exam_type, marks_obtained, max_marks, exam_date, entered_by) VALUES
(1,1,'unit_test',78,100,'2024-08-15',1),(1,2,'unit_test',85,100,'2024-08-16',2),(1,3,'unit_test',72,100,'2024-08-17',2),(1,4,'unit_test',88,100,'2024-08-18',3),(1,5,'unit_test',91,100,'2024-08-19',1),
(2,1,'unit_test',92,100,'2024-08-15',1),(2,2,'unit_test',88,100,'2024-08-16',2),(2,3,'unit_test',94,100,'2024-08-17',2),(2,4,'unit_test',90,100,'2024-08-18',3),(2,5,'unit_test',87,100,'2024-08-19',1),
(3,1,'unit_test',65,100,'2024-08-15',1),(3,2,'unit_test',70,100,'2024-08-16',2),(3,3,'unit_test',58,100,'2024-08-17',2),(3,4,'unit_test',75,100,'2024-08-18',3),(3,5,'unit_test',80,100,'2024-08-19',1),
(4,1,'unit_test',88,100,'2024-08-15',1),(4,2,'unit_test',82,100,'2024-08-16',2),(4,3,'unit_test',79,100,'2024-08-17',2),(4,4,'unit_test',95,100,'2024-08-18',3),(4,5,'unit_test',85,100,'2024-08-19',1),
(5,1,'unit_test',55,100,'2024-08-15',1),(5,2,'unit_test',62,100,'2024-08-16',2),(5,3,'unit_test',68,100,'2024-08-17',2),(5,4,'unit_test',71,100,'2024-08-18',3),(5,5,'unit_test',60,100,'2024-08-19',1),
(1,1,'midterm',82,100,'2024-10-10',1),(1,2,'midterm',79,100,'2024-10-11',2),(1,3,'midterm',76,100,'2024-10-12',2),
(2,1,'midterm',95,100,'2024-10-10',1),(3,1,'midterm',60,100,'2024-10-10',1),(4,1,'midterm',90,100,'2024-10-10',1),(5,1,'midterm',50,100,'2024-10-10',1);

INSERT INTO attendance (student_id, subject_id, date, status, marked_by) VALUES
(1,1,'2024-11-01','present',1),(2,1,'2024-11-01','present',1),(3,1,'2024-11-01','absent',1),(4,1,'2024-11-01','present',1),(5,1,'2024-11-01','late',1),
(1,1,'2024-11-04','present',1),(2,1,'2024-11-04','absent',1),(3,1,'2024-11-04','absent',1),(4,1,'2024-11-04','present',1),(5,1,'2024-11-04','present',1),
(1,1,'2024-11-05','present',1),(2,1,'2024-11-05','present',1),(3,1,'2024-11-05','absent',1),(4,1,'2024-11-05','present',1),(5,1,'2024-11-05','absent',1),
(1,2,'2024-11-01','present',2),(2,2,'2024-11-01','present',2),(3,2,'2024-11-01','present',2),(4,2,'2024-11-01','absent',2),(5,2,'2024-11-01','absent',2);

INSERT INTO fees (student_id, fee_type, amount, due_date, academic_year, status) VALUES
(1,'tuition',45000.00,'2024-07-31','2024-25','paid'),
(1,'exam',2000.00,'2024-11-30','2024-25','pending'),
(2,'tuition',45000.00,'2024-07-31','2024-25','paid'),
(2,'exam',2000.00,'2024-11-30','2024-25','paid'),
(3,'tuition',45000.00,'2024-07-31','2024-25','overdue'),
(3,'exam',2000.00,'2024-11-30','2024-25','pending'),
(4,'tuition',45000.00,'2024-07-31','2024-25','paid'),
(5,'tuition',45000.00,'2024-07-31','2024-25','partial'),
(5,'lab',5000.00,'2024-09-30','2024-25','overdue');

INSERT INTO fee_payments (fee_id, amount_paid, payment_date, payment_method) VALUES
(1,45000.00,'2024-07-15 10:00:00','online'),
(3,45000.00,'2024-07-20 11:00:00','cash'),
(4,2000.00,'2024-08-01 09:00:00','online'),
(7,45000.00,'2024-07-22 10:00:00','cheque'),
(8,20000.00,'2024-08-05 09:00:00','cash');

INSERT INTO announcements (title, content, posted_by, target_role) VALUES
('Exam Schedule Released','Final exams: December 10-20. Check notice board for detailed timetable.',1,'all'),
('PTM Scheduled Nov 25','Parent-Teacher Meeting is on November 25. Book your slots through the portal.',1,'all'),
('Fee Payment Reminder','Last date for exam fee payment is November 30. Avoid late penalty charges.',1,'parent'),
('Assignment Deadline Extended','Mathematics assignment due date extended to November 20.',2,'student');

INSERT INTO assignments (subject_id, teacher_id, title, description, due_date, max_marks) VALUES
(1,1,'Calculus Problem Set','Solve Chapter 5 problems 1-20 on Differential Calculus','2024-11-20',10),
(2,2,'Lab Report: Wave Properties','Detailed lab report on wave properties experiment from last class','2024-11-18',15),
(4,3,'Essay: Modern Literature','1000-word essay comparing two modern Indian authors','2024-11-25',10);

INSERT INTO messages (sender_id, receiver_id, subject, body) VALUES
(2,5,'Regarding Math Performance','Dear Aarav, your unit test score was 78/100 which is good, but I believe you can score above 90. Please practice more problems from NCERT exercises and reference books. Feel free to approach me during office hours.'),
(5,2,'Re: Math Performance','Thank you sir for the feedback. I will work harder and practice daily. Could you suggest some reference books for extra practice?'),
(2,10,'PTM Invitation - Aarav Mehta','Dear Mr. Mehta, I would like to discuss Aarav academic progress in our upcoming PTM. He is doing well overall but has scope for improvement in Mathematics. Please book a convenient slot.');

INSERT INTO notifications (user_id, title, message, type) VALUES
(5,'Assignment Due Soon','Calculus Problem Set is due in 5 days. Please submit on time.','assignment'),
(5,'New Message from Teacher','Rajesh Kumar sent you a message: Regarding Math Performance','general'),
(7,'Low Attendance Warning','Your attendance in Mathematics has dropped to 33%. Minimum 75% required.','attendance_low'),
(7,'Fee Payment Overdue','Tuition fee for 2024-25 is overdue since July 31. Please clear immediately to avoid penalty.','fee_due'),
(9,'Low Attendance Warning','Your attendance in Mathematics is 60%. This is below the required 75%.','attendance_low'),
(10,'PTM Reminder','Parent-Teacher Meeting is scheduled on November 25. Please book your time slot.','ptm'),
(1,'New Student Registered','Student Karan Joshi (STU005) has been enrolled in FY-A section.','general');

INSERT INTO ptm_schedules (teacher_id, student_id, parent_id, scheduled_date, time_slot, status) VALUES
(1,1,1,'2024-11-25','10:00-10:30','scheduled'),
(2,2,2,'2024-11-25','10:30-11:00','scheduled');

-- Views for reporting
CREATE OR REPLACE VIEW student_performance_summary AS
SELECT s.id AS student_id, u.full_name AS student_name, s.class, s.section,
  sub.name AS subject_name, m.exam_type, ROUND(AVG(m.marks_obtained),2) AS avg_marks
FROM students s JOIN users u ON s.user_id=u.id
JOIN marks m ON s.id=m.student_id JOIN subjects sub ON m.subject_id=sub.id
GROUP BY s.id, u.full_name, s.class, s.section, sub.name, m.exam_type;

CREATE OR REPLACE VIEW attendance_summary AS
SELECT s.id AS student_id, u.full_name AS student_name, sub.name AS subject_name,
  COUNT(*) AS total_classes,
  COUNT(CASE WHEN a.status='present' THEN 1 END) AS present_count,
  ROUND(COUNT(CASE WHEN a.status='present' THEN 1 END)*100.0/COUNT(*),2) AS attendance_percentage
FROM students s JOIN users u ON s.user_id=u.id
JOIN attendance a ON s.id=a.student_id JOIN subjects sub ON a.subject_id=sub.id
GROUP BY s.id, u.full_name, sub.name;

SELECT 'EduConnect database setup complete! Tables: 14, Sample records inserted.' AS status;
