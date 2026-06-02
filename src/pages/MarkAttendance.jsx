import { useState, useEffect } from "react";

const API = "http://localhost:5000/api";
const STATUSES = ["present", "absent", "late"];

const STATUS_CONFIG = {
  present: { label: "Present", color: "#22c55e", bg: "#f0fdf4" },
  absent:  { label: "Absent",  color: "#ef4444", bg: "#fef2f2" },
  late:    { label: "Late",    color: "#f59e0b", bg: "#fffbeb" },
};

export default function MarkAttendance({ user, navigate, course, date }) {
  const [register, setRegister] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState(false); // summary view after save

  useEffect(() => {
    if (!course || !date) { setLoading(false); return; }
    const url = `${API}/attendance/register?course_id=${course.id}&date=${date}`;
    fetch(url)
      .then(r => r.json())
      .then(data => {
        setRegister(data.map(s => ({ ...s, status: s.status || "absent" })));
        // If records already exist (editing), go straight to view mode
        const hasExisting = data.some(s => s.status !== null);
        setViewMode(hasExisting);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [course?.id, date]);

  const setStatus = (studentId, status) => {
    setRegister(prev => prev.map(s => s.student_id === studentId ? { ...s, status } : s));
    setSaved(false);
    setViewMode(false);
  };

  const markAll = (status) => {
    setRegister(prev => prev.map(s => ({ ...s, status })));
    setSaved(false);
    setViewMode(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`${API}/attendance/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          course_id: course.id,
          date,
          records: register.map(s => ({ student_id: s.student_id, status: s.status })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSaved(true);
      setViewMode(true); // switch to summary view
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const counts = register.reduce((acc, s) => {
    acc[s.status] = (acc[s.status] || 0) + 1;
    return acc;
  }, {});

  const attendanceRate = register.length > 0
    ? Math.round(((counts.present || 0) + (counts.late || 0)) / register.length * 100)
    : 0;

  if (!course) {
    return (
      <div className="page">
        <p style={{ color: "red" }}>No course selected.</p>
        <button className="back-btn" onClick={() => navigate("dashboard")}>← Back</button>
      </div>
    );
  }

  return (
    <div className="page">
      {/* ── HEADER ── */}
      <div className="page-header">
        <div>
          <div className="back-row">
            <button className="back-btn" onClick={() => navigate("dashboard")}>← Back to Dashboard</button>
          </div>
          <h2 className="page-title">{course.course_code} — {course.course_name}</h2>
          <p className="page-sub">
            Session date: <strong>
              {new Date(date + "T00:00:00").toLocaleDateString("en-ZA", {
                weekday: "long", year: "numeric", month: "long", day: "numeric"
              })}
            </strong>
          </p>
        </div>
        <div className="summary-badges">
          {STATUSES.map(s => (
            <div key={s} className="summary-badge" style={{ background: STATUS_CONFIG[s].bg, color: STATUS_CONFIG[s].color }}>
              <span className="badge-count">{counts[s] || 0}</span>
              <span className="badge-label">{STATUS_CONFIG[s].label}</span>
            </div>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading-state">Loading register…</div>
      ) : register.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">👥</span>
          <p>No students found.</p>
          <p className="empty-hint">Students need to be added by an administrator first.</p>
        </div>
      ) : (
        <>
          {/* ── SAVED SUMMARY BANNER ── */}
          {viewMode && saved && (
            <div className="saved-banner">
              <div className="saved-banner-left">
                <span className="saved-check">✓</span>
                <div>
                  <div className="saved-title">Register Saved Successfully</div>
                  <div className="saved-sub">Attendance rate: <strong>{attendanceRate}%</strong> ({register.length} students)</div>
                </div>
              </div>
              <button className="btn-outline" onClick={() => setViewMode(false)}>
                ✏️ Edit Register
              </button>
            </div>
          )}

          {/* ── VIEW MODE: read-only summary ── */}
          {viewMode ? (
            <div className="register-table-wrap">
              <table className="register-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Student No.</th>
                    <th>Full Name</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {register.map((s, i) => (
                    <tr key={s.student_id} className={`register-row status-${s.status}`}>
                      <td className="row-num">{i + 1}</td>
                      <td className="student-num">{s.student_number}</td>
                      <td className="student-name">{s.fullname}</td>
                      <td>
                        <span className={`status-pill ${s.status}`}>{s.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            /* ── EDIT MODE: toggle buttons ── */
            <>
              <div className="register-toolbar">
                <span className="toolbar-label">Mark all as:</span>
                {STATUSES.map(s => (
                  <button key={s} className="mark-all-btn"
                    style={{ color: STATUS_CONFIG[s].color, borderColor: STATUS_CONFIG[s].color }}
                    onClick={() => markAll(s)}>
                    {STATUS_CONFIG[s].label}
                  </button>
                ))}
                <span className="toolbar-total">{register.length} students</span>
              </div>

              <div className="register-table-wrap">
                <table className="register-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Student No.</th>
                      <th>Full Name</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {register.map((s, i) => (
                      <tr key={s.student_id} className={`register-row status-${s.status}`}>
                        <td className="row-num">{i + 1}</td>
                        <td className="student-num">{s.student_number}</td>
                        <td className="student-name">{s.fullname}</td>
                        <td className="status-cell">
                          <div className="status-toggle">
                            {STATUSES.map(st => (
                              <button
                                key={st}
                                className={`status-btn ${s.status === st ? "active" : ""}`}
                                style={s.status === st
                                  ? { background: STATUS_CONFIG[st].color, color: "#fff", borderColor: STATUS_CONFIG[st].color }
                                  : { color: STATUS_CONFIG[st].color, borderColor: STATUS_CONFIG[st].color }}
                                onClick={() => setStatus(s.student_id, st)}
                              >
                                {STATUS_CONFIG[st].label}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="save-bar">
                {error && <div className="error-msg">{error}</div>}
                <button className="btn-primary save-btn" onClick={handleSave} disabled={saving}>
                  {saving ? "Saving…" : "Save Register"}
                </button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}