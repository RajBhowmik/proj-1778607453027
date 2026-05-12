import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getRobots, getTasks, getFleets, getSensors } from "../services/api.js";
import { Bot, ListChecks, Radio, Network, ArrowRight } from "lucide-react";

export default function DashboardPage() {
  const [stats, setStats] = useState({ robots: 0, tasks: 0, fleets: 0, sensors: 0, activeRobots: 0 });
  const [robots, setRobots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [r, t, f, s] = await Promise.all([getRobots(), getTasks(), getFleets(), getSensors()]);
        setRobots(r.slice(0, 5));
        setStats({
          robots: r.length,
          tasks: t.length,
          fleets: f.length,
          sensors: s.length,
          activeRobots: r.filter((x) => x.status === "active").length,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p>Loading dashboard...</p>;

  const statCards = [
    { label: "Total Robots", value: stats.robots, icon: <Bot size={20} />, color: "var(--accent)" },
    { label: "Active Robots", value: stats.activeRobots, icon: <Bot size={20} />, color: "var(--success)" },
    { label: "Tasks", value: stats.tasks, icon: <ListChecks size={20} />, color: "var(--warning)" },
    { label: "Sensors", value: stats.sensors, icon: <Radio size={20} />, color: "#8b5cf6" },
    { label: "Fleets", value: stats.fleets, icon: <Network size={20} />, color: "#ec4899" },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard</h2>
      </div>

      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", marginBottom: "2rem" }}>
        {statCards.map((s) => (
          <div key={s.label} className="stat-card">
            <div className="flex items-center gap-1" style={{ color: s.color }}>
              {s.icon}
              <span className="stat-label">{s.label}</span>
            </div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex justify-between items-center mb-2">
          <h3>Recent Robots</h3>
          <Link to="/robots" className="flex items-center gap-1" style={{ fontSize: "0.85rem" }}>
            View all <ArrowRight size={14} />
          </Link>
        </div>
        {robots.length === 0 ? (
          <div className="empty-state">
            <Bot size={40} />
            <p>No robots yet. Add your first robot to get started.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {robots.map((r) => (
              <Link key={r.id} to={`/robots/${r.id}`} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.75rem", background: "var(--bg-input)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                <div className="flex items-center gap-2">
                  <Bot size={18} />
                  <div>
                    <div style={{ fontWeight: 600 }}>{r.name}</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{r.type} · {r.industry}</div>
                  </div>
                </div>
                <span className={`badge badge-${r.status}`}>{r.status}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}