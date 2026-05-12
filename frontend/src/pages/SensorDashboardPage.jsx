import { useState, useEffect } from "react";
import { getSensors, getCollisionMesh, getSensorReadings } from "../services/api.js";
import { Radio, AlertTriangle, Activity } from "lucide-react";

export default function SensorDashboardPage() {
  const [sensors, setSensors] = useState([]);
  const [meshData, setMeshData] = useState([]);
  const [selectedSensor, setSelectedSensor] = useState(null);
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    try {
      const [s, m] = await Promise.all([getSensors(), getCollisionMesh()]);
      setSensors(s);
      setMeshData(m);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function viewReadings(sensorId) {
    setSelectedSensor(sensorId);
    try {
      const data = await getSensorReadings(sensorId, 20);
      setReadings(data);
    } catch (err) {
      setError(err.message);
    }
  }

  function getRiskColor(risk) {
    if (risk > 0.7) return "var(--danger)";
    if (risk > 0.4) return "var(--warning)";
    return "var(--success)";
  }

  if (loading) return <p>Loading sensor data...</p>;

  return (
    <div>
      <div className="page-header">
        <h2>Sensor Fusion Dashboard</h2>
      </div>

      {error && <div style={{ color: "var(--danger)", marginBottom: "1rem" }}>{error}</div>}

      {/* Collision Mesh Section */}
      <div className="card" style={{ marginBottom: "2rem" }}>
        <h3 className="mb-2">
          <AlertTriangle size={18} style={{ verticalAlign: "middle", color: "var(--warning)" }} /> Real-Time Collision Mesh
        </h3>
        {meshData.length === 0 ? (
          <p style={{ color: "var(--text-muted)" }}>No collision sensors configured. Add LiDAR, proximity, or camera sensors to your robots.</p>
        ) : (
          <div className="collision-grid">
            {meshData.map((m) => (
              <div key={m.sensorId} className="collision-cell">
                <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{m.sensorName}</div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{m.robot.name} · {m.sensorType}</div>
                <div style={{ fontSize: "1.5rem", fontWeight: 700, color: getRiskColor(m.maxCollisionRisk), margin: "0.5rem 0" }}>
                  {(m.maxCollisionRisk * 100).toFixed(0)}%
                </div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Collision Risk</div>
                <div className="risk-bar">
                  <div
                    className="risk-bar-fill"
                    style={{ width: `${m.maxCollisionRisk * 100}%`, background: getRiskColor(m.maxCollisionRisk) }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* All Sensors */}
      <div className="grid grid-2">
        <div className="card">
          <h3 className="mb-2"><Radio size={18} style={{ verticalAlign: "middle" }} /> All Sensors ({sensors.length})</h3>
          {sensors.length === 0 ? (
            <p style={{ color: "var(--text-muted)" }}>No sensors found. Add sensors from the Robot detail page.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", maxHeight: 400, overflowY: "auto" }}>
              {sensors.map((s) => (
                <div
                  key={s.id}
                  onClick={() => viewReadings(s.id)}
                  style={{
                    padding: "0.75rem",
                    background: selectedSensor === s.id ? "rgba(59,130,246,0.15)" : "var(--bg-input)",
                    border: `1px solid ${selectedSensor === s.id ? "var(--accent)" : "var(--border)"}`,
                    borderRadius: "var(--radius)",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <div style={{ fontWeight: 600 }}>{s.name}</div>
                      <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                        {s.type} · {s.robot?.name} · {s._count?.readings || 0} readings
                      </div>
                    </div>
                    <span className={`badge badge-${s.status}`}>{s.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="mb-2"><Activity size={18} style={{ verticalAlign: "middle" }} /> Sensor Readings</h3>
          {!selectedSensor ? (
            <p style={{ color: "var(--text-muted)" }}>Select a sensor to view readings</p>
          ) : readings.length === 0 ? (
            <p style={{ color: "var(--text-muted)" }}>No readings recorded for this sensor</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", maxHeight: 400, overflowY: "auto" }}>
              {readings.map((r) => (
                <div key={r.id} style={{ padding: "0.5rem 0.75rem", background: "var(--bg-input)", borderRadius: "var(--radius)", border: "1px solid var(--border)", fontSize: "0.85rem" }}>
                  <div className="flex justify-between">
                    <span style={{ color: "var(--text-secondary)" }}>{new Date(r.timestamp).toLocaleTimeString()}</span>
                    <span style={{ color: getRiskColor(r.collisionRisk) }}>Risk: {(r.collisionRisk * 100).toFixed(0)}%</span>
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
                    {JSON.stringify(r.value)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}