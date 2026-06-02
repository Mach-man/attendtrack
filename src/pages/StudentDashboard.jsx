import { useState, useEffect } from "react";

const API = "http://localhost:5000/api";

export default function StudentDashboard({ user }) {
  const [records, setRecords] = useState([]);
  const [studentId, setStudentId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Find the student record for this user
    fetch(`${API}/students`)
      .then(r => r.json())
      .then(students => {
        const me = students.find(s => s.user_id === user.id);
        if (me) {
          setStudentId(me.id);
          return fetch(`${API}/attendance/student/${me.id}`).then(r => r.json());
        }
        return [];
      })
      .then(data => { setRecords(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [user.id]);

  const STATUS_COLOR = { present: "#22c55e", absent: "#ef4444", late: "#f59e0b" };

  // Group by course
  const byCourse = records.reduce((acc, r) => {
    const key = r.course_code;
    if (!acc[key]) acc[key] = { course_name: r.course_name, course_code: r.course_code, records: [] };
    acc[key].records.push(r);
    return acc;
  }, {});

  const attendanceRate = (recs) => {
    const present = recs.filter(r => r.status === "present").length;
    const late = recs.filter(r => r.status === "late").length;
    return recs.length > 0 ? Math.round(((present + late) / recs.length) * 100) : 0;
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h2 className="page-title">My Attendance</h2>
          <p className="page-sub">View your attendance record across all courses</p>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">Loading your records…</div>
      ) : records.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📋</span>
          <p>No attendance records yet.</p>
          <p className="empty-hint">Records will appear once your lecturer marks attendance.</p>
        </div>
      ) : (
        <div className="student-courses">
          {Object.values(byCourse).map(group => {
            const rate = attendanceRate(group.records);
            return (
              <div key={group.course_code} className="student-course-card">
                <div className="scc-header">
                  <div>
                    <div className="course-code">{group.course_code}</div>
                    <div className="course-name">{group.course_name}</div>
                  </div>
                  <div className="rate-circle" style={{ "--rate-color": rate >= 75 ? "#22c55e" : rate >= 50 ? "#f59e0b" : "#ef4444" }}>
                    <span className="rate-value">{rate}%</span>
                    <span className="rate-label">Attended</span>
                  </div>
                </div>
                <table className="data-table compact">
                  <thead><tr><th>Date</th><th>Status</th></tr></thead>
                  <tbody>
                    {group.records.map(r => (
                      <tr key={r.id}>
                        <td>{r.attendance_date?.slice(0, 10)}</td>
                        <td><span className={`status-pill ${r.status}`}>{r.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}