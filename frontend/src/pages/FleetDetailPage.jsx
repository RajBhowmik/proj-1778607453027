import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getFleet, getRobots, assignRobotToFleet, removeFleetAssignment, syncFleet, updateFleet } from "../services/api.js";
import { ArrowLeft, Plus, Trash2, RefreshCw, Bot } from "lucide-react";

export default function FleetDetailPage() {
  const { id } = useParams();
  const [fleet, setFleet] = useState(null);
  const [robots, setRobots] = useState([]);
  const [showAssign, setShowAssign] = useState(false);
  const [assignForm, setAssignForm] = useState({ robotId: "", role: "worker" });
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    try {
      const [f, r] = await Promise.all([getFleet(id), getRobots()]);
      setFleet(f);
      setRobots(r);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { load(); }, [id]);

  async function handleAssign(e) {
    e.preventDefault();
    try {
      await assignRobotToFleet(id, assignForm);
      setShowAssign(false);
      setAssignForm({ robotId: "", role: "worker" });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRemove(assignmentId) {
    try {
      await removeFleetAssignment(id, assignmentId);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSync() {
    setSyncing(true);
    try {
      await syncFleet(id);
      setTimeout(() => {
        load();
        setSyncing(false);
      }, 3500);
    } catch (err) {
      setError(err.message);
      setSyncing(false);
    }
  }

  if (!fleet) return <p>{error || "Loading..."}</p>;

  const assignedRobotIds = new Set(fleet.assignments?.map((a) => a.robotId) || []);
  const availableRobots = robots.filter((r) => !assignedRobotIds.has(r.id));

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center gap-2">
          <Link to="/fleets"><ArrowLeft size={20} /></Link>
          <h2>{fleet.name}</h2>
          <span className="badge badge-active">{fleet.syncMode}</span>
        </div>
        <div className="flex gap-1">
          <button className="btn-secondary" onClick={handleSync} disabled={syncing}>
            <RefreshCw size={16} className={syncing ? "spin" : ""} style={{ verticalAlign: "middle", marginRight: 4 }} />
            {syncing ? "Syncing..." : "Sync Fleet"}
          </button>
          <button className="btn-primary" onClick={() => setShowAssign(true)}>
            <Plus size={16} style={{ verticalAlign: "middle", marginRight: 4 }} /> Assign Robot
          </button>
        </div>
      </div>

      {error && <div style={{ color: "var(--danger)", marginBottom: "1rem" }}>{error}</div>}

      {fleet.description && (
        <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem" }}>{fleet.description}</p>
      )}

      <div className="card">
        <h3 className="mb-2">Assigned Robots ({fleet.assignments?.length || 0})</h3>
        {fleet.assignments?.length === 0 ? (
          <div className="empty-state">
            <Bot size={40} />
            <p>No robots assigned to this fleet yet.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {fleet.assignments.map((a) => (
              <div key={a.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem", background: "var(--bg-input)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                <div className="flex items-center gap-2">
                  <Bot size={20} style={{ color: "var(--accent)" }} />
                  <div>
                    <div style={{ fontWeight: 600 }}>{a.robot?.name}</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                      {a.robot?.type} · {a.role}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge badge-${a.syncStatus}`}>{a.syncStatus}</span>
                  <span className={`badge badge-${a.robot?.status || "idle"}`}>{a.robot?.status}</span>
                  <button className="btn-danger btn-sm" onClick={() => handleRemove(a.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showAssign && (
        <div className="modal-overlay" onClick={() => setShowAssign(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Assign Robot to Fleet</h3>
            {availableRobots.length === 0 ? (
              <div>
                <p style={{ color: "var(--text-muted)" }}>All your robots are already assigned to this fleet.</p>
                <div className="form-actions">
                  <button className="btn-secondary" onClick={() => setShowAssign(false)}>Close</button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleAssign}>
                <div className="form-group">
                  <label>Robot</label>
                  <select value={assignForm.robotId} onChange={(e) => setAssignForm({ ...assignForm, robotId: e.target.value })} required>
                    <option value="">Select robot...</option>
                    {availableRobots.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.type})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Role</label>
                  <select value={assignForm.role} onChange={(e) => setAssignForm({ ...assignForm, role: e.target.value })}>
                    <option value="worker">Worker</option>
                    <option value="leader">Leader</option>
                  </select>
                </div>
                <div className="form-actions">
                  <button type="button" className="btn-secondary" onClick={() => setShowAssign(false)}>Cancel</button>
                  <button type="submit" className="btn-primary">Assign</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}