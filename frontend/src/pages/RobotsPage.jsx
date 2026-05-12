import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getRobots, createRobot, deleteRobot } from "../services/api.js";
import { Bot, Plus, Trash2, ChevronRight } from "lucide-react";

export default function RobotsPage() {
  const [robots, setRobots] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", type: "arm", industry: "logistics", ipAddress: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    try {
      const data = await getRobots();
      setRobots(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    try {
      await createRobot(form);
      setShowModal(false);
      setForm({ name: "", type: "arm", industry: "logistics", ipAddress: "" });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this robot?")) return;
    try {
      await deleteRobot(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p>Loading robots...</p>;

  return (
    <div>
      <div className="page-header">
        <h2>Robots</h2>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} style={{ verticalAlign: "middle", marginRight: 4 }} /> Add Robot
        </button>
      </div>

      {error && <div style={{ color: "var(--danger)", marginBottom: "1rem" }}>{error}</div>}

      {robots.length === 0 ? (
        <div className="empty-state card">
          <Bot size={48} />
          <h3 style={{ marginTop: "1rem" }}>No robots yet</h3>
          <p>Add your first collaborative robot to get started.</p>
        </div>
      ) : (
        <div className="grid grid-2">
          {robots.map((r) => (
            <div key={r.id} className="card" style={{ position: "relative" }}>
              <div className="flex justify-between items-center mb-1">
                <div className="flex items-center gap-1">
                  <Bot size={20} style={{ color: "var(--accent)" }} />
                  <h3 style={{ fontSize: "1.1rem" }}>{r.name}</h3>
                </div>
                <span className={`badge badge-${r.status}`}>{r.status}</span>
              </div>
              <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "1rem" }}>
                <span style={{ textTransform: "capitalize" }}>{r.type}</span> · {r.industry}
                {r.ipAddress && <> · {r.ipAddress}</>}
              </div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
                {r._count?.sensors || 0} sensors · {r._count?.gripProfiles || 0} grip profiles
              </div>
              <div className="flex justify-between items-center">
                <Link to={`/robots/${r.id}`} className="flex items-center gap-1" style={{ fontSize: "0.85rem" }}>
                  Details <ChevronRight size={14} />
                </Link>
                <button className="btn-danger btn-sm" onClick={() => handleDelete(r.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Add New Robot</h3>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Name</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g., Arm-01" />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="arm">Robotic Arm</option>
                  <option value="mobile">Mobile Unit</option>
                </select>
              </div>
              <div className="form-group">
                <label>Industry</label>
                <select value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })}>
                  <option value="agriculture">Agriculture</option>
                  <option value="healthcare">Healthcare</option>
                  <option value="logistics">Logistics</option>
                </select>
              </div>
              <div className="form-group">
                <label>IP Address (optional)</label>
                <input value={form.ipAddress} onChange={(e) => setForm({ ...form, ipAddress: e.target.value })} placeholder="192.168.1.100" />
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Create Robot</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}