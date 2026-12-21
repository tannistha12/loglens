import { NavLink, Route, Routes } from "react-router-dom";
import Upload from "./pages/Upload.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import History from "./pages/History.jsx";

export default function App() {
  return (
    <>
      <header className="top">
        <div className="brand">LogLens</div>
        <nav>
          <NavLink to="/" end>Upload</NavLink>
          <NavLink to="/history">History</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Upload />} />
          <Route path="/analysis/:id" element={<Dashboard />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </main>
    </>
  );
}
