import { useState } from "react";
import Login from "./pages/Login";
import LecturerDashboard from "./pages/LecturerDashboard";
import MarkAttendance from "./pages/MarkAttendance";
import AdminDashboard from "./pages/AdminDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import "./App.css";

export default function App() {
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState({ name: "dashboard", props: {} });

  const navigate = (name, props = {}) => {
    console.log("NAVIGATE CALLED:", name, props);
    setCurrentPage({ name, props });
  };

  const handleLogin = (u) => {
    console.log("LOGIN:", u);
    setUser(u);
    setCurrentPage({ name: "dashboard", props: {} });
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentPage({ name: "dashboard", props: {} });
  };

  if (!user) return <Login onLogin={handleLogin} />;

  console.log("RENDER — role:", user.role, "| page:", currentPage.name, "| props:", currentPage.props);

  const renderPage = () => {
    const { name, props } = currentPage;

    if (user.role === "lecturer") {
      if (name === "mark") {
        console.log("→ Rendering MarkAttendance");
        return (
          <MarkAttendance
            user={user}
            navigate={navigate}
            course={props.course}
            date={props.date}
          />
        );
      }
      console.log("→ Rendering LecturerDashboard");
      return <LecturerDashboard user={user} navigate={navigate} />;
    }

    if (user.role === "admin") {
      console.log("→ Rendering AdminDashboard");
      return <AdminDashboard user={user} navigate={navigate} />;
    }

    if (user.role === "student") {
      console.log("→ Rendering StudentDashboard");
      return <StudentDashboard user={user} navigate={navigate} />;
    }

    return <div className="page"><p>Unknown role: {user.role}</p></div>;
  };

  return (
    <div className="app-shell">
      <Navbar user={user} onLogout={handleLogout} navigate={navigate} />
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
}

function Navbar({ user, onLogout, navigate }) {
  return (
    <nav className="navbar">
      <div className="nav-brand" onClick={() => navigate("dashboard")}>
        <span className="brand-icon">◈</span>
        <span className="brand-text">AttendTrack</span>
      </div>
      <div className="nav-right">
        <div className="nav-user">
          <span className="user-role-badge">{user.role}</span>
          <span className="user-name">{user.fullname}</span>
        </div>
        <button className="logout-btn" onClick={onLogout}>Sign out</button>
      </div>
    </nav>
  );
}