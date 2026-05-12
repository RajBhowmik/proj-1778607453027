import { useState, useEffect } from "react";
import { getGripProfiles, createGripProfile, updateGripProfile, deleteGripProfile, getRobots, optimizeGrip } from "../services/api.js";
import { Hand, Plus, Trash2, Sparkles, Save } from "lucide-react";

export default function GripCalibrationPage() {
  const [profiles, setProfiles] = useState([]);
  const [robots, setRobots] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ robotId: "", name: "", gripForce: 25, gripSpeed: 50, fingerSpread: 90, adaptiveMode: true, objectType: "" });
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    try {
      const [p, r] = await Promise.all([getGripProfiles(), getRobots()]);
      setProfiles(p);
      setRobots(r);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleSave(e) {
    e.preventDefault();
    try {
      if (editing) {
        await updateGripProfile(editing, form);
      } else {
        await createGripProfile(form);
      }
      setShowModal(false);
      setEditing(null);
      setForm({ robotId: "", name: "", gripForce: 25, gripSpeed: 50, fingerSpread: 90, adaptiveMode: true, objectType: "" });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this grip profile?")) return;
    try {
      await deleteGripProfile(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(profile) {
    setEditing(profile.id);
    setForm({
      robotId: profile.robotId,
      name: profile.name,
      gripForce: profile.gripForce,
      gripSpeed: profile.gripSpeed,
      fingerSpread: profile.fingerSpread,
      adaptiveMode: profile.adaptiveMode,
      objectType: profile.objectType || "",
    });
    setShowModal(true);
    setAiSuggestion(null);
  }

  async function handleAIOptimize() {
    if (!form.objectType) {
      setError("Enter an object type to optimize for");
      return;
    }
    setAiLoading(true);
    try {
      const data = await optimizeGrip(form.objectType, form, "arm");
      setAiSuggestion(data.suggestion);
    } catch (err) {
      setError(err.message);
    } finally {
      setAiLoading(false);
    }
  }

  function applySuggestion() {
    if (aiSuggestion) {
      setForm({
        ...form,
        gripForce: aiSuggestion.gripForce,
        gripSpeed: aiSuggestion.gripSpeed,
        fingerSpread: aiSuggestion.fingerSpread,
        adaptiveMode: aiSuggestion.adaptiveMode,
      });
      setAiSuggestion(null);
    }
  }

  if (loading) return <p>Loading grip profiles...</p>;

  return (
    <div>
      <div className="page-header">
        <h2>Adaptive Grip Calibration</h2>
        <button className="btn-primary" onClick={() => { setShowModal(true); setEditing(null); setForm({ robotId: robots[0]?.id || "", name: "", gripForce: 25, gripSpeed: 50, fingerSpread: 90, adaptiveMode: true, objectType: "" }); }}>
          <Plus size={16} style={{ verticalAlign: "middle", marginRight: 4 }} /> New Profile
        </button>
      </div>

      {error && <div style={{ color: "var(--danger)", marginBottom: "1rem" }}>{error}</div>}

      {profiles.length === 0 ? (
        <div className="empty-state card">
          <Hand size={48} />
          <h3 style={{ marginTop: "1rem" }}>No grip profiles yet</h3>
          <p>Create a grip calibration profile for your robots.</p>
        </div>
      ) : (
        <div className="grid grid-2">
          {profiles.map((p) => (
            <div key={p.id} className="card">
              <div className="flex justify-between items-center mb-1">
                <h3 style={{ fontSize: "1.05rem" }}>{p.name}</h3>
                <span className={`badge ${p.adaptiveMode ? "badge-active" : "badge-idle"}`}>
                  {p.adaptiveMode ? "Adaptive" : "Fixed"}
                </span>
              </div>
              <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "1rem" }}>
                {p.robot?.name} {p.objectType && <>· {p.objectType}</>}
              </div>

              <div className="grip-slider-group">
                <label><span>Grip Force</span><span>{p.gripForce}N</span></label>
                <div className="risk-bar" style={{ height: 8 }}>
                  <div className="risk-bar-fill" style={{ width: `${p.gripForce}%`, background: "var(--accent)" }} />
                </div>
              </div>
              <div className="grip-slider-group">
                <label><span>Grip Speed</span><span>{p.gripSpeed}mm/s</span></label>
                <div className="risk-bar" style={{ height: 8 }}>
                  <div className="risk-bar-fill" style={{ width: `${p.gripSpeed}%`, background: "var(--success)" }} />
                </div>
              </div>
              <div className="grip-slider-group">
                <label><span>Finger Spread</span><span>{p.fingerSpread}°</span></label>
                <div className="risk-bar" style={{ height: 8 }}>
                  <div className="risk-bar-fill" style={{ width: `${(p.fingerSpread / 180) * 100}%`, background: "var(--warning)" }} />
                </div>
              </div>

              <div className="flex justify-between items-center mt-1">
                <button className="btn-secondary btn-sm" onClick={() => startEdit(p)}>Edit</button>
                <button className="btn-danger btn-sm" onClick={() => handleDelete(p.id)}><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setAiSuggestion(null); }}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 550 }}>
            <h3>{editing ? "Edit" : "New"} Grip Profile</h3>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Profile Name</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g., Delicate Objects" />
              </div>
              {!editing && (
                <div className="form-group">
                  <label>Robot</label>
                  <select value={form.robotId} onChange={(e) => setForm({ ...form, robotId: e.target.value })} required>
                    <option value="">Select robot...</option>
                    {robots.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
                </div>
              )}
              <div className="form-group">
                <label>Object Type</label>
                <input value={form.objectType} onChange={(e) => setForm({ ...form, objectType: e.target.value })} placeholder="e.g., egg, circuit board, box" />
              </div>

              <div className="grip-slider-group">
                <label><span>Grip Force</span><span>{form.gripForce}N</span></label>
                <input type="range" min="0" max="100" value={form.gripForce} onChange={(e) => setForm({ ...form, gripForce: parseFloat(e.target.value) })} />
              </div>
              <div className="grip-slider-group">
                <label><span>Grip Speed</span><span>{form.gripSpeed}mm/s</span></label>
                <input type="range" min="0" max="100" value={form.gripSpeed} onChange={(e) => setForm({ ...form, gripSpeed: parseFloat(e.target.value) })} />
              </div>
              <div className="grip-slider-group">
                <label><span>Finger Spread</span><span>{form.fingerSpread}°</span></label>
                <input type="range" min="0" max="180" value={form.fingerSpread} onChange={(e) => setForm({ ...form, fingerSpread: parseFloat(e.target.value) })} />
              </div>

              <div className="form-group">
                <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <input type="checkbox" checked={form.adaptiveMode} onChange={(e) => setForm({ ...form, adaptiveMode: e.target.checked })} style={{ width: "auto" }} />
                  Adaptive Mode
                </label>
              </div>

              <button type="button" className="btn-secondary" onClick={handleAIOptimize} disabled={aiLoading} style={{ marginBottom: "1rem", width: "100%" }}>
                <Sparkles size={14} style={{ verticalAlign: "middle", marginRight: 4 }} />
                {aiLoading ? "Optimizing..." : "AI Optimize"}
              </button>

              {aiSuggestion && (
                <div style={{ background: "rgba(59,130,246,0.1)", border: "1px solid var(--accent)", borderRadius: "var(--radius)", padding: "1rem", marginBottom: "1rem" }}>
                  <div style={{ fontWeight: 600, marginBottom: "0.5rem" }}>AI Suggestion:</div>
                  <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                    Force: {aiSuggestion.gripForce}N · Speed: {aiSuggestion.gripSpeed}mm/s · Spread: {aiSuggestion.fingerSpread}°
                  </div>
                  {aiSuggestion.reasoning && (
                    <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.5rem" }}>{aiSuggestion.reasoning}</div>
                  )}
                  <button type="button" className="btn-success btn-sm mt-1" onClick={applySuggestion}>Apply Suggestion</button>
                </div>
              )}

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => { setShowModal(false); setAiSuggestion(null); }}>Cancel</button>
                <button type="submit" className="btn-primary"><Save size={14} style={{ verticalAlign: "middle" }} /> Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}