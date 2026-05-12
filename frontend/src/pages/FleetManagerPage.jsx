import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getFleets, createFleet, deleteFleet } from "../services/api.js";
import { Network, Plus, Trash2, ChevronRight } from "lucide-react";

export default function FleetManagerPage() {
  const [fleets, setFleets] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", syncMode: "manual" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    try {
      const data = await getFleets();
      setFleets(data);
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
      await createFleet(form);
      setShowModal(false);
      setForm({ name: "", description: "", syncMode: "manual" });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this fleet?")) return;
    try {
      await deleteFleet(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p>Loading fleets...</p>;

  return (
    <div>
      <div className="page-header">
        <h2>Fleet Sync Manager</h2>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} style={{ verticalAlign: "middle", marginRight: 4 }} /> New Fleet
        </button>
      </div>

      {error && <div style={{ color: "var(--danger)", marginBottom: "1rem" }}>{error}</div>}

      {fleets.length === 0 ? (
        <div className="empty-state card">
          <Network size={48} />
          <h3 style={{ marginTop: "1rem" }}>No fleets yet</h3>
          <p>Create a fleet to coordinate multiple robots.</p>
        </div>
      ) : (
        <div className="grid grid-2">
          {fleets.map((f) => (
            <div key={f.id} className="card">
              <div className="flex justify-between items-center mb-1">
                <h3 style={{ fontSize: "1.05rem" }}>{f.name}</h3>
                <span className="badge badge-active">{f.syncMode}</span>
              </div>
              {f.description && <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "0.75rem" }}>{f.description}</p>}
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
                {f._count?.assignments || 0} robots assigned
              </div>
              <div className="flex justify-between items-center">
                <Link to={`/fleets/${f.id}`} className="flex items-center gap-1" style={{ fontSize: "0.85rem" }}>
                  Manage <ChevronRight size={14} />
                </Link>
                <button className="btn-danger btn-sm" onClick={() => handleDelete(f.id)}>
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
            <h3>Create New Fleet</h3>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Fleet Name</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g., Warehouse Team A" />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Fleet description..." />
              </div>
              <div className="form-group">
                <label>Sync Mode</label>
                <select value={form.syncMode} onChange={(e) => setForm({ ...form, syncMode: e.target.value })}>
                  <option value="manual">Manual</option>
                  <option value="auto">Auto</option>
                  <option value="scheduled">Scheduled</option>
                </select>
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Create Fleet</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}