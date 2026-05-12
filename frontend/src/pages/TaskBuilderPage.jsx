import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getTasks, createTask, deleteTask, generateTask } from "../services/api.js";
import { ListChecks, Plus, Trash2, ChevronRight, Sparkles } from "lucide-react";

export default function TaskBuilderPage() {
  const [tasks, setTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    try {
      const data = await getTasks();
      setTasks(data);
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
      await createTask(form);
      setShowModal(false);
      setForm({ name: "", description: "" });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this task?")) return;
    try {
      await deleteTask(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAIGenerate() {
    setAiLoading(true);
    setAiResult(null);
    try {
      const data = await generateTask(aiPrompt, "arm", "logistics");
      setAiResult(data.steps);
    } catch (err) {
      setError(err.message);
    } finally {
      setAiLoading(false);
    }
  }

  if (loading) return <p>Loading tasks...</p>;

  return (
    <div>
      <div className="page-header">
        <h2>Visual Task Builder</h2>
        <div className="flex gap-1">
          <button className="btn-secondary" onClick={() => setShowAI(true)}>
            <Sparkles size={16} style={{ verticalAlign: "middle", marginRight: 4 }} /> AI Generate
          </button>
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} style={{ verticalAlign: "middle", marginRight: 4 }} /> New Task
          </button>
        </div>
      </div>

      {error && <div style={{ color: "var(--danger)", marginBottom: "1rem" }}>{error}</div>}

      {tasks.length === 0 ? (
        <div className="empty-state card">
          <ListChecks size={48} />
          <h3 style={{ marginTop: "1rem" }}>No tasks yet</h3>
          <p>Create a task or use AI to generate one from a description.</p>
        </div>
      ) : (
        <div className="grid grid-2">
          {tasks.map((t) => (
            <div key={t.id} className="card">
              <div className="flex justify-between items-center mb-1">
                <h3 style={{ fontSize: "1.05rem" }}>{t.name}</h3>
                <span className={`badge badge-${t.status}`}>{t.status}</span>
              </div>
              {t.description && <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "0.75rem" }}>{t.description}</p>}
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
                {t._count?.steps || 0} steps · Updated {new Date(t.updatedAt).toLocaleDateString()}
              </div>
              <div className="flex justify-between items-center">
                <Link to={`/tasks/${t.id}`} className="flex items-center gap-1" style={{ fontSize: "0.85rem" }}>
                  Edit Task <ChevronRight size={14} />
                </Link>
                <button className="btn-danger btn-sm" onClick={() => handleDelete(t.id)}>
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
            <h3>Create New Task</h3>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Task Name</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g., Pick and Place Cycle" />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Describe the task..." />
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Create Task</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAI && (
        <div className="modal-overlay" onClick={() => { setShowAI(false); setAiResult(null); }}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 600 }}>
            <h3><Sparkles size={18} style={{ verticalAlign: "middle" }} /> AI Task Generator</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "1rem" }}>
              Describe what you want the robot to do in natural language.
            </p>
            <div className="form-group">
              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                rows={3}
                placeholder="e.g., Pick up a box from conveyor belt A, inspect it with the camera, then place it on shelf B"
              />
            </div>
            <button className="btn-primary" onClick={handleAIGenerate} disabled={aiLoading || !aiPrompt.trim()} style={{ marginBottom: "1rem" }}>
              {aiLoading ? "Generating..." : "Generate Steps"}
            </button>
            {aiResult && (
              <div>
                <h4 style={{ marginBottom: "0.75rem" }}>Generated Steps:</h4>
                <div className="step-list">
                  {aiResult.map((step, i) => (
                    <div key={i} className="step-item">
                      <div className="step-number">{i + 1}</div>
                      <div className="step-content">
                        <div className="step-action">{step.action}</div>
                        <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{step.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="form-actions" style={{ marginTop: "1rem" }}>
              <button className="btn-secondary" onClick={() => { setShowAI(false); setAiResult(null); }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}