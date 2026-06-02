import { useState } from "react";

const API = "http://localhost:5000/api";

export default function Login({ onLogin }) {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Login fields
  const [loginData, setLoginData] = useState({ email: "", password: "" });

  // Signup fields
  const [signupData, setSignupData] = useState({
    fullname: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "student",
    student_number: "",
  });

  const handleLogin = async () => {
    setError("");
    if (!loginData.email || !loginData.password) return setError("Please fill in all fields");
    setLoading(true);
    try {
      const res = await fetch(`${API}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    setError("");
    const { fullname, email, password, confirmPassword, role, student_number } = signupData;

    if (!fullname || !email || !password || !confirmPassword) return setError("Please fill in all fields");
    if (password !== confirmPassword) return setError("Passwords do not match");
    if (password.length < 4) return setError("Password must be at least 4 characters");
    if (role === "student" && !student_number) return setError("Student number is required");

    setLoading(true);
    try {
      let res, data;

      if (role === "student") {
        // Creates user + student record
        res = await fetch(`${API}/students`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fullname, email, password, student_number }),
        });
      } else {
        // Creates user only (lecturer/admin)
        res = await fetch(`${API}/users`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fullname, email, password, role }),
        });
      }

      data = await res.json();
      if (!res.ok) throw new Error(data.error || "Signup failed");

      // Auto login after signup
      const loginRes = await fetch(`${API}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const loginData = await loginRes.json();
      if (!loginRes.ok) throw new Error("Account created but login failed. Please log in manually.");
      onLogin(loginData.user);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (m) => {
    setMode(m);
    setError("");
    setLoginData({ email: "", password: "" });
    setSignupData({ fullname: "", email: "", password: "", confirmPassword: "", role: "student", student_number: "" });
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-header">
          <span className="login-icon">◈</span>
          <h1 className="login-title">AttendTrack</h1>
          <p className="login-subtitle">Attendance Management System</p>
        </div>

        {/* Mode Toggle */}
        <div className="auth-toggle">
          <button
            className={`auth-toggle-btn ${mode === "login" ? "active" : ""}`}
            onClick={() => switchMode("login")}
          >
            Sign In
          </button>
          <button
            className={`auth-toggle-btn ${mode === "signup" ? "active" : ""}`}
            onClick={() => switchMode("signup")}
          >
            Sign Up
          </button>
        </div>

        {/* ── LOGIN FORM ── */}
        {mode === "login" && (
          <div className="login-form">
            <div className="field-group">
              <label className="field-label">Email</label>
              <input
                className="field-input"
                type="email"
                placeholder="you@university.ac.za"
                value={loginData.email}
                onChange={e => setLoginData(p => ({ ...p, email: e.target.value }))}
                onKeyDown={e => e.key === "Enter" && handleLogin()}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Password</label>
              <input
                className="field-input"
                type="password"
                placeholder="••••••••"
                value={loginData.password}
                onChange={e => setLoginData(p => ({ ...p, password: e.target.value }))}
                onKeyDown={e => e.key === "Enter" && handleLogin()}
              />
            </div>
            {error && <div className="error-msg">{error}</div>}
            <button className="btn-primary full-width" onClick={handleLogin} disabled={loading}>
              {loading ? "Signing in…" : "Sign In"}
            </button>
            <p className="auth-switch-hint">
              Don't have an account?{" "}
              <span className="auth-link" onClick={() => switchMode("signup")}>Sign up</span>
            </p>
          </div>
        )}

        {/* ── SIGNUP FORM ── */}
        {mode === "signup" && (
          <div className="login-form">
            <div className="field-group">
              <label className="field-label">Full Name</label>
              <input
                className="field-input"
                type="text"
                placeholder="Jane Doe"
                value={signupData.fullname}
                onChange={e => setSignupData(p => ({ ...p, fullname: e.target.value }))}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Email</label>
              <input
                className="field-input"
                type="email"
                placeholder="you@university.ac.za"
                value={signupData.email}
                onChange={e => setSignupData(p => ({ ...p, email: e.target.value }))}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Role</label>
              <select
                className="field-input"
                value={signupData.role}
                onChange={e => setSignupData(p => ({ ...p, role: e.target.value, student_number: "" }))}
              >
                <option value="student">Student</option>
                <option value="lecturer">Lecturer</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            {signupData.role === "student" && (
              <div className="field-group">
                <label className="field-label">Student Number</label>
                <input
                  className="field-input"
                  type="text"
                  placeholder="e.g. 220045123"
                  value={signupData.student_number}
                  onChange={e => setSignupData(p => ({ ...p, student_number: e.target.value }))}
                />
              </div>
            )}
            <div className="field-group">
              <label className="field-label">Password</label>
              <input
                className="field-input"
                type="password"
                placeholder="••••••••"
                value={signupData.password}
                onChange={e => setSignupData(p => ({ ...p, password: e.target.value }))}
              />
            </div>
            <div className="field-group">
              <label className="field-label">Confirm Password</label>
              <input
                className="field-input"
                type="password"
                placeholder="••••••••"
                value={signupData.confirmPassword}
                onChange={e => setSignupData(p => ({ ...p, confirmPassword: e.target.value }))}
              />
            </div>
            {error && <div className="error-msg">{error}</div>}
            <button className="btn-primary full-width" onClick={handleSignup} disabled={loading}>
              {loading ? "Creating account…" : "Create Account"}
            </button>
            <p className="auth-switch-hint">
              Already have an account?{" "}
              <span className="auth-link" onClick={() => switchMode("login")}>Sign in</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}