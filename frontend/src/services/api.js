const BASE = "/api";

function getHeaders() {
  const headers = { "Content-Type": "application/json" };
  const token = localStorage.getItem("token");
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: getHeaders(),
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

// Auth
export function register(email, password, name) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password, name }),
  });
}

export function login(email, password) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function getMe() {
  return request("/auth/me");
}

// Robots
export function getRobots() {
  return request("/robots");
}

export function getRobot(id) {
  return request(`/robots/${id}`);
}

export function createRobot(data) {
  return request("/robots", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateRobot(id, data) {
  return request(`/robots/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteRobot(id) {
  return request(`/robots/${id}`, { method: "DELETE" });
}

// Tasks
export function getTasks() {
  return request("/tasks");
}

export function getTask(id) {
  return request(`/tasks/${id}`);
}

export function createTask(data) {
  return request("/tasks", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateTask(id, data) {
  return request(`/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteTask(id) {
  return request(`/tasks/${id}`, { method: "DELETE" });
}

export function addTaskStep(taskId, data) {
  return request(`/tasks/${taskId}/steps`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateTaskStep(taskId, stepId, data) {
  return request(`/tasks/${taskId}/steps/${stepId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteTaskStep(taskId, stepId) {
  return request(`/tasks/${taskId}/steps/${stepId}`, { method: "DELETE" });
}

// Sensors
export function getSensors() {
  return request("/sensors");
}

export function getSensor(id) {
  return request(`/sensors/${id}`);
}

export function createSensor(data) {
  return request("/sensors", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function getSensorReadings(id, limit = 50) {
  return request(`/sensors/${id}/readings?limit=${limit}`);
}

export function createSensorReading(id, data) {
  return request(`/sensors/${id}/readings`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function getCollisionMesh() {
  return request("/sensors/collision-mesh");
}

// Grip Profiles
export function getGripProfiles() {
  return request("/grip-profiles");
}

export function getGripProfile(id) {
  return request(`/grip-profiles/${id}`);
}

export function createGripProfile(data) {
  return request("/grip-profiles", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateGripProfile(id, data) {
  return request(`/grip-profiles/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteGripProfile(id) {
  return request(`/grip-profiles/${id}`, { method: "DELETE" });
}

// Fleets
export function getFleets() {
  return request("/fleets");
}

export function getFleet(id) {
  return request(`/fleets/${id}`);
}

export function createFleet(data) {
  return request("/fleets", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateFleet(id, data) {
  return request(`/fleets/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteFleet(id) {
  return request(`/fleets/${id}`, { method: "DELETE" });
}

export function assignRobotToFleet(fleetId, data) {
  return request(`/fleets/${fleetId}/assign`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function removeFleetAssignment(fleetId, assignmentId) {
  return request(`/fleets/${fleetId}/assignments/${assignmentId}`, {
    method: "DELETE",
  });
}

export function syncFleet(fleetId) {
  return request(`/fleets/${fleetId}/sync`, { method: "POST" });
}

// AI
export function generateTask(prompt, robotType, industry) {
  return request("/ai/generate-task", {
    method: "POST",
    body: JSON.stringify({ prompt, robotType, industry }),
  });
}

export function optimizeGrip(objectType, currentProfile, robotType) {
  return request("/ai/optimize-grip", {
    method: "POST",
    body: JSON.stringify({ objectType, currentProfile, robotType }),
  });
}