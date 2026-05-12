import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getRobot, updateRobot, createSensor } from "../services/api.js";
import { Bot, Radio, Hand, ArrowLeft, Plus, Save } from "lucide-react";

export default function RobotDetailPage() {
  const { id } = useParams();
  const [robot, setRobot] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [showSensorModal, setShowSensorModal] = useState(false);
  const [sensorForm, setSensorForm] = useState({ name: "", type: "lidar" });
  const [error, setError] = useState("");

  async function load() {
    try {
      const data = await getRobot(id);
      setRobot(data);
      setForm({ name: data.name, type: data.type, status: data.status, industry: data.industry, ipAddress: data.ipAddress || "" });
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { load(); }, [id]);

  async function handleSave() {
    try {
      await updateRobot(id, form);
      setEditing(false);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddSensor(e) {
    e.preventDefault();
    try {
      await createSensor({ robotId: id, name: sensorForm.name, type: sensorForm.type });
      setShowSensorModal(false);
      setSensorForm({ name: "", type: "lidar" });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!robot) return <p>{error || "Loading..."}</p>;

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center gap-2">
          <Link to="/robots"><ArrowLeft size={20} /></Link>
          <h2>{robot.name}</h2>
          <span className={`badge badge-${robot.status}`}>{robot.status}</span>
        </div>
        <button className="btn-primary" onClick={() => editing ? handleSave() : setEditing(true)}>
          {editing ? <><Save size={16} /> Save</> : "Edit"}
        </button>
      </div>

      {error && <div style={{ color: "var(--danger)", marginBottom: "1rem" }}>{error}</div>}

      <div className="grid grid-2" style={{ marginBottom: "2rem" }}>
        <div className="card">
          <h3 className="mb-2">Robot Info</h3>
          {editing ? (
            <div>
              <div className="form-group">
                <label>Name</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="idle">Idle</option>
                  <option value="active">Active</option>
                  <option value="error">Error</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>
              <div className="form-group">
                <label>Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="arm">Arm</option>
                  <option value="mobile">Mobile</option>
                </select>
              </div>
              <div className="form-group">
                <label>IP Address</label>
                <input value={form.ipAddress} onChange={(e) => setForm({ ...form, ipAddress: e.target.value })} />
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.9rem" }}>
              <div><span style={{ color: "var(--text-muted)" }}>Type:</span> {robot.type}</div>
              <div><span style={{ color: "var(--text-muted)" }}>Industry:</span> {robot.industry}</div>
              <div><span style={{ color: "var(--text-muted)" }}>IP:</span> {robot.ipAddress || "Not set"}</div>
              <div><span style={{ color: "var(--text-muted)" }}>Firmware:</span> {robot.firmwareVersion || "Unknown"}</div>
              <div><span style={{ color: "var(--text-muted)" }}>Last Ping:</span> {robot.lastPing ? new Date(robot.lastPing).toLocaleString() : "Never"}</div>
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="mb-1">Fleet Assignments</h3>
          {robot.fleetAssignments?.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Not assigned to any fleet</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {robot.fleetAssignments?.map((a) => (
                <Link key={a.id} to={`/fleets/${a.fleet.id}`} style={{ padding: "0.5rem", background: "var(--bg-input)", borderRadius: "var(--radius)", fontSize: "0.9rem" }}>
                  {a.fleet.name} ({a.role})
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ marginBottom: "2rem" }}>
        <div className="flex justify-between items-center mb-2">
          <h3><Radio size={18} style={{ verticalAlign: "middle" }} /> Sensors ({robot.sensors?.length || 0})</h3>
          <button className="btn-primary btn-sm" onClick={() => setShowSensorModal(true)}>
            <Plus size={14} /> Add Sensor
          </button>
        </div>
        {robot.sensors?.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>No sensors attached</p>
        ) : (
          <div className="grid grid-3">
            {robot.sensors?.map((s) => (
              <div key={s.id} style={{ padding: "0.75rem", background: "var(--bg-input)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                <div style={{ fontWeight: 600 }}>{s.name}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{s.type} · {s.status}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h3><Hand size={18} style={{ verticalAlign: "middle" }} /> Grip Profiles ({robot.gripProfiles?.length || 0})</h3>
        {robot.gripProfiles?.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginTop: "0.5rem" }}>No grip profiles configured</p>
        ) : (
          <div className="grid grid-3" style={{ marginTop: "1rem" }}>
            {robot.gripProfiles?.map((g) => (
              <div key={g.id} style={{ padding: "0.75rem", background: "var(--bg-input)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                <div style={{ fontWeight: 600 }}>{g.name}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                  Force: {g.gripForce}N · Speed: {g.gripSpeed}mm/s
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showSensorModal && (
        <div className="modal-overlay" onClick={() => setShowSensorModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Add Sensor</h3>
            <form onSubmit={handleAddSensor}>
              <div className="form-group">
                <label>Name</label>
                <input value={sensorForm.name} onChange={(e) => setSensorForm({ ...sensorForm, name: e.target.value })} required placeholder="e.g., Front LiDAR" />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select value={sensorForm.type} onChange={(e) => setSensorForm({ ...sensorForm, type: e.target.value })}>
                  <option value="lidar">LiDAR</option>
                  <option value="camera">Camera</option>
                  <option value="force">Force</option>
                  <option value="proximity">Proximity</option>
                  <option value="temperature">Temperature</option>
                </select>
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowSensorModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Add Sensor</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}