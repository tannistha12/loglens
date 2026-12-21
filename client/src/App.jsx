import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import Icon from "./components/Icon.jsx";
import Upload from "./pages/Upload.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import History from "./pages/History.jsx";

export default function App() {
  const { pathname } = useLocation();
  const isAnalysis = pathname.startsWith("/analysis/");

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink className="brand" to="/" aria-label="LogLens home">
          <span className="brand-mark"><Icon name="pulse" /></span>
          <span>Log<span className="brand-accent">Lens</span><small>OBSERVABILITY</small></span>
        </NavLink>

        <div className="nav-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}>
            <Icon name="upload" /><span>New analysis</span>
          </NavLink>
          <NavLink to="/history" className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}>
            <Icon name="clock" /><span>Analysis history</span>
          </NavLink>
          {isAnalysis && (
            <span className="nav-item current-analysis" aria-current="page">
              <Icon name="chart" /><span>Current analysis</span>
            </span>
          )}
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot" />
          <span><strong>LogLens ready</strong><small>Statistical analysis engine</small></span>
        </div>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <span className="eyebrow">CLOUD OPERATIONS <span>/</span> LOG INTELLIGENCE</span>
          <span className="topbar-status"><i className="status-dot" /> Analysis workspace</span>
        </header>
        <main className="content">
          <Routes>
            <Route path="/" element={<Upload />} />
            <Route path="/analysis/:id" element={<Dashboard />} />
            <Route path="/history" element={<History />} />
            <Route path="*" element={<Upload />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
