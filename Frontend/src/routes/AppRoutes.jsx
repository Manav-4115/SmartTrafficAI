import { Routes, Route, Navigate } from "react-router-dom";

import Landing from "../pages/Landing.jsx";
import Login from "../pages/Login.jsx";
import Register from "../pages/Register.jsx";
import Dashboard from "../pages/Dashboard.jsx";
import Simulation from "../pages/Simulation.jsx";
import Live from "../pages/Live.jsx";
import Results from "../pages/Results.jsx";
import MainLayout from "../layouts/MainLayout.jsx";
import useAuth from "../hooks/useAuth";
import { useEffect, useState } from "react";

// 🔒 Protected Route Wrapper
function ProtectedRoute({ children }) {
  const { user, fetchUser } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      await fetchUser();
      setLoading(false);
    };
    checkUser();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        Checking Auth...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* 🌐 Public Routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* 🔒 Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Dashboard />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/results"
        element={
          <MainLayout>
            <Results />
          </MainLayout>
        }
      />
      <Route
        path="/simulation"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Simulation />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/live"
        element={
          <ProtectedRoute>
            <MainLayout>
              <Live />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* ❌ Unknown route */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
