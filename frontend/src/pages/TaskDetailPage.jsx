import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getTask, updateTask, addTaskStep, updateTaskStep, deleteTaskStep, getRobots } from "../services/api.js";
import { ArrowLeft, Plus, Trash2, Save, GripVertical } from "lucide-react";

const ACTIONS = ["move", "grip", "release", "wait", "scan", "custom"];

export default function TaskDetailPage() {
  const { id } = useParams();
  const [task, setTask] = useState(null);
  const [robots, setRobots] = useState([]);
  const [showStepModal, setShowStepModal] = useState(false);
  const [stepForm, setStepForm] = useState({ action: "move", robotId: "", parameters: "{}" });
  const [error, setError] = useState("");

  async function load() {
    try {
      const [t, r] = await Promise.all([getTask(id), getRobots()]);
      setTask(t);
      setRobots(r);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { load(); }, [id]);

  async function handleStatusChange(status) {
    try {
      await updateTask(id, { status });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddStep(e) {
    e.preventDefault();
    try {
      let params = {};
      try { params = JSON.parse(stepForm.parameters); } catch { params = {}; }
      await addTaskStep(id, {
        action: stepForm.action,
        robotId: stepForm.robotId || null,
        parameters: params,
      });
      setShowStepModal(false);
      setStepForm({ action: "move", robotId: "", parameters: "{}" });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteStep(stepId) {
    try {
      await deleteTaskStep(id, stepId);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!task) return <p>{error || "Loading..."}</p>;

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center gap-2">
          <Link to="/tasks"><ArrowLeft size={20} /></Link>
          <h2>{task.name}</h2>
          <span className={`badge badge-${task.status}`}>{task.status}</span>
        </div>
        <div className="flex gap-1">
          {task.status === "draft" && (
            <button className="btn-success btn-sm" onClick={() => handleStatusChange("active")}>Activate</button>
          )}
          {task.status === "active" && (
            <button className="btn-secondary btn-sm" onClick={() => handleStatusChange("paused")}>Pause</button>
          )}
          {task.status === "paused" && (
            <button className="btn-success btn-sm" onClick={() => handleStatusChange("active")}>Resume</button>
          )}
        </div>
      </div>

      {error && <div style={{ color: "var(--danger)", marginBottom: "1rem" }}>{error}</div>}

      {task.description && (
        <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem" }}>{task.description}</p>
      )}

      <div className="card">
        <div className="flex justify-between items-center mb-2">
          <h3>Task Steps ({task.steps?.length || 0})</h3>
          <button className="btn-primary btn-sm" onClick={() => setShowStepModal(true)}>
            <Plus size={14} /> Add Step
          </button>
        </div>

        {task.steps?.length === 0 ? (
          <div className="empty-state">
            <p>No steps yet. Add steps to build your task sequence.</p>
          </div>
        ) : (
          <div className="step-list">
            {task.steps.map((step, i) => (
              <div key={step.id} className="step-item">
                <GripVertical size={16} style={{ color: "var(--text-muted)", cursor: "grab" }} />
                <div className="step-number">{i + 1}</div>
                <div className="step-content">
                  <div className="step-action">{step.action}</div>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                    {step.robot ? `Robot: ${step.robot.name}` : "No robot assigned"}
                    {step.parameters && Object.keys(step.parameters).length > 0 && (
                      <> · Params: {JSON.stringify(step.parameters)}</>
                    )}
                  </div>
                </div>
                <button className="btn-danger btn-sm" onClick={() => handleDeleteStep(step.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showStepModal && (
        <div className="modal-overlay" onClick={() => setShowStepModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Add Task Step</h3>
            <form onSubmit={handleAddStep}>
              <div className="form-group">
                <label>Action</label>
                <select value={stepForm.action} onChange={(e) => setStepForm({ ...stepForm, action: e.target.value })}>
                  {ACTIONS.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Robot (optional)</label>
                <select value={stepForm.robotId} onChange={(e) => setStepForm({ ...stepForm, robotId: e.target.value })}>
                  <option value="">No robot</option>
                  {robots.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Parameters (JSON)</label>
                <textarea value={stepForm.parameters} onChange={(e) => setStepForm({ ...stepForm, parameters: e.target.value })} rows={3} placeholder='{"x": 100, "y": 200}' />
              </div>
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowStepModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Add Step</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}