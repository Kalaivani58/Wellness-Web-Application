import { useLocation } from "react-router-dom";
import React, { useEffect, useState } from "react";
import { Routes, Route, useNavigate, Navigate, Outlet } from "react-router-dom";
import Cookies from "js-cookie";
// import axios from "axios";
import Login from "./pages/Login/Login";
import TermsOfService from "./pages/TermsOfService/TermsOfService";
import PrivacyPolicy from "./pages/PrivacyPolicy/PrivacyPolicy";
import TrainerDashboard from "./pages/Dashboard/Trainer/TrainerDashboard";
import * as API from "../src/constants/Api";
import { apiGet } from "./services/ApiServices";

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
  const location = useLocation();

  // useEffect(() => {
  //   const checkToken = () => {
  //     const token = Cookies.get("access_token");
  //     const role = Cookies.get("user_role");

  //     if (!token || !role) {
  //       setIsAuthenticated(false);
  //       return;
  //     }

  //     axios
  //       .get(API.VERIFY_TOKEN_API, {
  //         headers: {
  //           Authorization: `Bearer ${token}`,
  //         },
  //       })
  //       .then(() => {
  //         setUserRole(role);
  //         setIsAuthenticated(true);
  //       })
  //       .catch(() => {
  //         setIsAuthenticated(false);
  //       });
  //   };

  //   checkToken();
  // }, []);

  useEffect(() => {
    const checkToken = () => {
      const token = Cookies.get("access_token");
      const role = Cookies.get("user_role");
  
      if (!token || !role) {
        setIsAuthenticated(false);
        return;
      }
  
      apiGet(API.VERIFY_TOKEN_API) 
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
    const publicPages = ["/terms-of-service", "/privacy-policy", "/login"];

    if (!publicPages.includes(location.pathname)) {
      if (isAuthenticated === false) {
        navigate("/login", { replace: true });
      } else if (isAuthenticated && userRole) {
        const roleToRoute: { [key: string]: string } = {
          "finance manager": "/dashboard/finance-dashboard",
          "center manager": "/dashboard/center-manager-dashboard",
          "fom": "/dashboard/fom-dashboard",
          "admin": "/dashboard/admin-dashboard",
          "owner": "/dashboard/owner-dashboard",
          "user": "/dashboard/trainer-dashboard",
        };

        const route = roleToRoute[userRole];
        if (route) {
          navigate(route, { replace: true });
        } else {
          navigate("/login", { replace: true });
        }
      }
    }
  }, [isAuthenticated, userRole, location.pathname, navigate]);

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
