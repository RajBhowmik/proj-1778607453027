import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import Layout from "./components/Layout.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import RobotsPage from "./pages/RobotsPage.jsx";
import RobotDetailPage from "./pages/RobotDetailPage.jsx";
import TaskBuilderPage from "./pages/TaskBuilderPage.jsx";
import TaskDetailPage from "./pages/TaskDetailPage.jsx";
import SensorDashboardPage from "./pages/SensorDashboardPage.jsx";
import GripCalibrationPage from "./pages/GripCalibrationPage.jsx";
import FleetManagerPage from "./pages/FleetManagerPage.jsx";
import FleetDetailPage from "./pages/FleetDetailPage.jsx";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="main-content"><p>Loading...</p></div>;
  if (!user) return <Navigate to="/login" />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<DashboardPage />} />
        <Route path="robots" element={<RobotsPage />} />
        <Route path="robots/:id" element={<RobotDetailPage />} />
        <Route path="tasks" element={<TaskBuilderPage />} />
        <Route path="tasks/:id" element={<TaskDetailPage />} />
        <Route path="sensors" element={<SensorDashboardPage />} />
        <Route path="grip-calibration" element={<GripCalibrationPage />} />
        <Route path="fleets" element={<FleetManagerPage />} />
        <Route path="fleets/:id" element={<FleetDetailPage />} />
      </Route>
    </Routes>
  );
}