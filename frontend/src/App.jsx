import { useState } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Workspace from "./pages/Workspace";
import "./index.css";

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [wsDoc, setWsDoc] = useState(null);

  if (!user) return <Login onLogin={setUser} />;

  const openWorkspace = (doc) => {
    setWsDoc(doc);
    setPage("workspace");
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span className="logo-icon">🔍</span>
          <div>
            <p className="logo-title">OCR Studio</p>
            <p className="logo-sub">Smart Handwriting</p>
          </div>
        </div>
        <nav>
          <button
            className={`nav-btn ${page === "dashboard" ? "active" : ""}`}
            onClick={() => setPage("dashboard")}
          >
            📁 คลังเอกสาร
          </button>
          <button
            className={`nav-btn ${page === "workspace" ? "active" : ""}`}
            onClick={() => setPage("workspace")}
          >
            ✏️ Workspace
          </button>
        </nav>
        <div className="sidebar-footer">
          <p className="user-info">👤 {user}</p>
          <button className="logout-btn" onClick={() => setUser(null)}>
            ออกจากระบบ
          </button>
          <p className="project-label">โปรเจคจบ 2025</p>
        </div>
      </aside>

      <main className="main-content">
        {page === "dashboard" && (
          <Dashboard onOpenWorkspace={openWorkspace} />
        )}
        {page === "workspace" && (
          <Workspace doc={wsDoc} />
        )}
      </main>
    </div>
  );
}
