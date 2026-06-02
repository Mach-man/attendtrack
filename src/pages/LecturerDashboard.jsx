import { useState, useEffect } from "react";

const API = "http://localhost:5000/api";

export default function LecturerDashboard({ user, navigate }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);

  useEffect(() => {
    fetch(`${API}/courses/lecturer/${user.id}`)
      .then(r => r.json())
      .then(data => { setCourses(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [user.id]);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2 className="page-title">My Courses</h2>
          <p className="page-sub">Select a course and date to mark attendance</p>
        </div>
        <div className="date-picker-group">
          <label className="field-label">Session Date</label>
          <input
            className="field-input date-input"
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="loading-state">Loading courses…</div>
      ) : courses.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📚</span>
          <p>No courses assigned to you yet.</p>
          <p className="empty-hint">Contact your administrator to assign courses.</p>
        </div>
      ) : (
        <div className="courses-grid">
          {courses.map(course => (
            <div key={course.id} className="course-card">
              <div className="course-code">{course.course_code}</div>
              <div className="course-name">{course.course_name}</div>
              <div className="course-meta">Lecturer: {course.lecturer_name}</div>
              <button
                className="btn-primary mark-btn"
                onClick={() => navigate("mark", { course, date: selectedDate })}
              >
                Mark Attendance
                <span className="btn-arrow">→</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}