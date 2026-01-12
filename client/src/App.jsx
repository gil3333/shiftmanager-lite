import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Layout from "./components/Layout";
import ProtectedRoute from "./auth/ProtectedRoute";
import RolesPage from "./Admin/RolesPage";

import Login from "./pages/Login";
import RegisterAdmin from "./pages/RegisterAdmin";
import Dashboard from "./pages/Dashboard";

import UsersPage from "./Admin/UsersPage";
import WeekSchedule from "./Admin/WeekSchedule";
import SwapInbox from "./Admin/SwapInbox";

import MyShifts from "./Employee/MyShifts";
import MySwapRequests from "./Employee/MySwapRequests";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />

          <Route path="login" element={<Login />} />
          <Route path="register-admin" element={<RegisterAdmin />} />

          <Route
            path="dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin */}
          <Route
            path="admin/users"
            element={
              <ProtectedRoute role="admin">
                <UsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin/week"
            element={
              <ProtectedRoute role="admin">
                <WeekSchedule />
              </ProtectedRoute>
            }
          />
          <Route
            path="admin/swaps"
            element={
              <ProtectedRoute role="admin">
                <SwapInbox />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/roles"
            element={
              <ProtectedRoute role="admin">
                <RolesPage />
              </ProtectedRoute>
            }
          />


          {/* Employee */}
          <Route
            path="employee/shifts"
            element={
              <ProtectedRoute role="employee">
                <MyShifts />
              </ProtectedRoute>
            }
          />
          <Route
            path="employee/swaps"
            element={
              <ProtectedRoute role="employee">
                <MySwapRequests />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
