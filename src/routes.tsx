import React, { useEffect, useState } from "react";
import { Routes, Route, useNavigate, Navigate, Outlet } from "react-router-dom";
import Cookies from "js-cookie";
import axios from "axios";
import Login from "../src/pages/Login/login";
import TermsOfService from "../src/pages/TermsOfService/terms";
import PrivacyPolicy from "../src/pages/PrivacyPolicy/policy";
import TrainerDashboard from "../src/pages/Dashboard/trainerDashboard";

const ProtectedRoute: React.FC<{ isAllowed: boolean; redirectTo: string }> = ({
  isAllowed,
  redirectTo,
}) => {
  return isAllowed ? <Outlet /> : <Navigate to={redirectTo} />;
};

const AppRoutes: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const checkToken = () => {
      const token = Cookies.get("access_token");
      const role = Cookies.get("user_role");

      if (!token || !role) {
        setIsAuthenticated(false);
        return;
      }

      axios
        .get("http://127.0.0.1:8000/verify-token", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        .then(() => {
          setUserRole(role);
          setIsAuthenticated(true);
        })
        .catch(() => {
          setIsAuthenticated(false);
        });
    };

    checkToken();
  }, []);

  useEffect(() => {
    if (isAuthenticated === false) {
      navigate("/login", { replace: true });
    } else if (isAuthenticated && userRole) {
      const roleToRoute: { [key: string]: string } = {
        "finance manager": "/dashboard/finance-dashboard",
        "center manager": "/dashboard/center-manager-dashboard",
        fom: "/dashboard/fom-dashboard",
        admin: "/dashboard/admin-dashboard",
        owner: "/dashboard/owner-dashboard",
        user: "/dashboard/trainer-dashboard",
      };

      const route = roleToRoute[userRole];
      if (route) {
        navigate(route, { replace: true });
      } else {
        navigate("/login", { replace: true });
      }
    }
  }, [isAuthenticated, userRole, navigate]);

  if (isAuthenticated === null) {
    return <div>Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/terms-of-service" element={<TermsOfService />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute
            isAllowed={isAuthenticated && !!userRole}
            redirectTo="/login"
          />
        }
      >
        <Route
          path="trainer-dashboard"
          element={
            userRole === "user" ? (
              <TrainerDashboard />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
