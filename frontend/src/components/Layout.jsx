import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { Bot, LayoutDashboard, Cpu, ListChecks, Radio, Hand, Network, LogOut } from "lucide-react";

export default function Layout() {
  const { user, logoutUser } = useAuth();

  const links = [
    { to: "/", icon: <LayoutDashboard size={18} />, label: "Dashboard" },
    { to: "/robots", icon: <Bot size={18} />, label: "Robots" },
    { to: "/tasks", icon: <ListChecks size={18} />, label: "Task Builder" },
    { to: "/sensors", icon: <Radio size={18} />, label: "Sensors" },
    { to: "/grip-calibration", icon: <Hand size={18} />, label: "Grip Calibration" },
    { to: "/fleets", icon: <Network size={18} />, label: "Fleet Manager" },
  ];

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1><Cpu size={22} /> CoBot Studio</h1>
        </div>
        <nav className="sidebar-nav">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) => isActive ? "active" : ""}
            >
              {l.icon} {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "0.5rem" }}>
            {user?.name}
          </div>
          <button className="btn-secondary btn-sm" onClick={logoutUser} style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}