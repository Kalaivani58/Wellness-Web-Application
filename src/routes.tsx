import React, { useEffect, useState } from "react";
import { Routes, Route, useNavigate, Navigate } from "react-router-dom";
import Cookies from "js-cookie";
import axios from "axios";
import Login from "./login";
import TermsOfService from "./terms";
import PrivacyPolicy from "./policy";
import TrainerDashboard from "./trainerDashboard";

const AppRoutes: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const checkToken = async () => {
      const token = Cookies.get("access_token");

      if (!token) {
        setIsAuthenticated(false);
        return;
      }

      try {
        const response = await axios.post(
          "http://127.0.0.1:8000/verify-token",
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const { role } = response.data.data;
        setUserRole(role);
        setIsAuthenticated(true);
      } catch (error) {
        setIsAuthenticated(false);
      }
    };

    checkToken();
  }, []);

  useEffect(() => {
    if (isAuthenticated === false) {
      navigate("/login", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  if (isAuthenticated === null) {
    return <div>Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/terms-of-service" element={<TermsOfService />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      {userRole === "user" && (
        <Route path="/trainer-dashboard" element={<TrainerDashboard />} />
      )}
      {userRole === "center manager" && (
        <Route path="/trainer-dashboard" element={<TrainerDashboard />} />
      )}
      {userRole === "fom" && (
        <Route path="/trainer-dashboard" element={<TrainerDashboard />} />
      )}
      {userRole === "admin" && (
        <Route path="/trainer-dashboard" element={<TrainerDashboard />} />
      )}
      {userRole === "owner" && (
        <Route path="/trainer-dashboard" element={<TrainerDashboard />} />
      )}
      {userRole === "finance manager" && (
        <Route path="/trainer-dashboard" element={<TrainerDashboard />} />
      )}
    </Routes>
  );
};

export default AppRoutes;
