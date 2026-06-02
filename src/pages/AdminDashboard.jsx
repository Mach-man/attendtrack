import { useState, useEffect } from "react";

const API = "http://localhost:5000/api";

export default function AdminDashboard({ user }) {
  const [tab, setTab] = useState("overview");
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(false);

  // New student form
  const [newStudent, setNewStudent] = useState({ fullname: "", email: "", password: "", student_number: "" });
  // New course form
  const [newCourse, setNewCourse] = useState({ course_code: "", course_name: "", lecturer_id: "" });
  // New lecturer form
  const [newLecturer, setNewLecturer] = useState({ fullname: "", email: "", password: "" });

  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    const [s, c, l, a] = await Promise.all([
      fetch(`${API}/students`).then(r => r.json()),
      fetch(`${API}/courses`).then(r => r.json()),
      fetch(`${API}/users/role/lecturer`).then(r => r.json()),
      fetch(`${API}/attendance`).then(r => r.json()),
    ]);
    setStudents(Array.isArray(s) ? s : []);
    setCourses(Array.isArray(c) ? c : []);
    setLecturers(Array.isArray(l) ? l : []);
    setAttendance(Array.isArray(a) ? a : []);
    setLoading(false);
  };

  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(""), 3000); };

  const addStudent = async () => {
    const { fullname, email, password, student_number } = newStudent;
    if (!fullname || !email || !password || !student_number) return flash("All fields required");
    const res = await fetch(`${API}/students`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newStudent) });
    if (res.ok) { flash("Student added ✓"); setNewStudent({ fullname: "", email: "", password: "", student_number: "" }); fetchAll(); }
    else { const d = await res.json(); flash(d.error); }
  };

  const addCourse = async () => {
    const { course_code, course_name, lecturer_id } = newCourse;
    if (!course_code || !course_name || !lecturer_id) return flash("All fields required");
    const res = await fetch(`${API}/courses`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newCourse) });
    if (res.ok) { flash("Course added ✓"); setNewCourse({ course_code: "", course_name: "", lecturer_id: "" }); fetchAll(); }
    else { const d = await res.json(); flash(d.error); }
  };

  const addLecturer = async () => {
    const { fullname, email, password } = newLecturer;
    if (!fullname || !email || !password) return flash("All fields required");
    const res = await fetch(`${API}/users`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...newLecturer, role: "lecturer" }) });
    if (res.ok) { flash("Lecturer added ✓"); setNewLecturer({ fullname: "", email: "", password: "" }); fetchAll(); }
    else { const d = await res.json(); flash(d.error); }
  };

  const deleteStudent = async (id) => {
    if (!confirm("Delete this student?")) return;
    await fetch(`${API}/students/${id}`, { method: "DELETE" });
    fetchAll();
  };

  const deleteCourse = async (id) => {
    if (!confirm("Delete this course?")) return;
    await fetch(`${API}/courses/${id}`, { method: "DELETE" });
    fetchAll();
  };

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "students", label: `Students (${students.length})` },
    { id: "courses", label: `Courses (${courses.length})` },
    { id: "lecturers", label: `Lecturers (${lecturers.length})` },
    { id: "attendance", label: "Attendance Log" },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Admin Dashboard</h2>
          <p className="page-sub">Manage the entire attendance system</p>
        </div>
      </div>

      {msg && <div className="flash-msg">{msg}</div>}

      <div className="tab-bar">
        {tabs.map(t => (
          <button key={t.id} className={`tab-btn ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {loading && <div className="loading-state">Loading…</div>}

      {/* OVERVIEW */}
      {tab === "overview" && (
        <div className="stats-grid">
          {[
            { label: "Total Students", value: students.length, icon: "🎓" },
            { label: "Total Courses", value: courses.length, icon: "📚" },
            { label: "Total Lecturers", value: lecturers.length, icon: "👨‍🏫" },
            { label: "Attendance Records", value: attendance.length, icon: "📋" },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* STUDENTS */}
      {tab === "students" && (
        <div className="admin-section">
          <div className="form-card">
            <h3 className="form-title">Add New Student</h3>
            <div className="form-row">
              <input className="field-input" placeholder="Full Name" value={newStudent.fullname} onChange={e => setNewStudent(p => ({ ...p, fullname: e.target.value }))} />
              <input className="field-input" placeholder="Email" value={newStudent.email} onChange={e => setNewStudent(p => ({ ...p, email: e.target.value }))} />
              <input className="field-input" placeholder="Password" type="password" value={newStudent.password} onChange={e => setNewStudent(p => ({ ...p, password: e.target.value }))} />
              <input className="field-input" placeholder="Student Number" value={newStudent.student_number} onChange={e => setNewStudent(p => ({ ...p, student_number: e.target.value }))} />
              <button className="btn-primary" onClick={addStudent}>Add Student</button>
            </div>
          </div>
          <table className="data-table">
            <thead><tr><th>Student No.</th><th>Full Name</th><th>Email</th><th></th></tr></thead>
            <tbody>
              {students.map(s => (
                <tr key={s.id}>
                  <td>{s.student_number}</td>
                  <td>{s.fullname}</td>
                  <td>{s.email}</td>
                  <td><button className="delete-btn" onClick={() => deleteStudent(s.id)}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* COURSES */}
      {tab === "courses" && (
        <div className="admin-section">
          <div className="form-card">
            <h3 className="form-title">Add New Course</h3>
            <div className="form-row">
              <input className="field-input" placeholder="Course Code (e.g. CS101)" value={newCourse.course_code} onChange={e => setNewCourse(p => ({ ...p, course_code: e.target.value }))} />
              <input className="field-input" placeholder="Course Name" value={newCourse.course_name} onChange={e => setNewCourse(p => ({ ...p, course_name: e.target.value }))} />
              <select className="field-input" value={newCourse.lecturer_id} onChange={e => setNewCourse(p => ({ ...p, lecturer_id: e.target.value }))}>
                <option value="">Select Lecturer</option>
                {lecturers.map(l => <option key={l.id} value={l.id}>{l.fullname}</option>)}
              </select>
              <button className="btn-primary" onClick={addCourse}>Add Course</button>
            </div>
          </div>
          <table className="data-table">
            <thead><tr><th>Code</th><th>Course Name</th><th>Lecturer</th><th></th></tr></thead>
            <tbody>
              {courses.map(c => (
                <tr key={c.id}>
                  <td><span className="course-code-badge">{c.course_code}</span></td>
                  <td>{c.course_name}</td>
                  <td>{c.lecturer_name || "—"}</td>
                  <td><button className="delete-btn" onClick={() => deleteCourse(c.id)}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* LECTURERS */}
      {tab === "lecturers" && (
        <div className="admin-section">
          <div className="form-card">
            <h3 className="form-title">Add New Lecturer</h3>
            <div className="form-row">
              <input className="field-input" placeholder="Full Name" value={newLecturer.fullname} onChange={e => setNewLecturer(p => ({ ...p, fullname: e.target.value }))} />
              <input className="field-input" placeholder="Email" value={newLecturer.email} onChange={e => setNewLecturer(p => ({ ...p, email: e.target.value }))} />
              <input className="field-input" placeholder="Password" type="password" value={newLecturer.password} onChange={e => setNewLecturer(p => ({ ...p, password: e.target.value }))} />
              <button className="btn-primary" onClick={addLecturer}>Add Lecturer</button>
            </div>
          </div>
          <table className="data-table">
            <thead><tr><th>Full Name</th><th>Email</th></tr></thead>
            <tbody>
              {lecturers.map(l => (
                <tr key={l.id}>
                  <td>{l.fullname}</td>
                  <td>{l.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ATTENDANCE LOG */}
      {tab === "attendance" && (
        <div className="admin-section">
          <table className="data-table">
            <thead><tr><th>Date</th><th>Student No.</th><th>Student</th><th>Course</th><th>Status</th></tr></thead>
            <tbody>
              {attendance.map(a => (
                <tr key={a.id}>
                  <td>{a.attendance_date?.slice(0, 10)}</td>
                  <td>{a.student_number}</td>
                  <td>{a.student_name}</td>
                  <td><span className="course-code-badge">{a.course_code}</span></td>
                  <td><span className={`status-pill ${a.status}`}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}