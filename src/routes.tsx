import { useLocation } from "react-router-dom";
import React, { useEffect } from "react";
import { Routes, Route, useNavigate, Navigate, Outlet } from "react-router-dom";
import Cookies from "js-cookie";
import Login from "./pages/Login/login";
import TermsOfService from "./pages/TermsOfService/TermsOfService";
import PrivacyPolicy from "./pages/PrivacyPolicy/PrivacyPolicy";
import TrainerDashboard from "./pages/Dashboard/Trainer/TrainerLanding/TrainerDashboard";
import * as API from "./constants/api";
import { apiGet } from "./services/ApiServices";
import CalendarPage from "./pages/Dashboard/Trainer/CalendarPage/CalendarPage";
import CreateSession from "./pages/Dashboard/Trainer/CreateSession/CreateSession";
import WorkoutLibrary from "./pages/Dashboard/Trainer/WorkoutLibrary/WorkoutLibrary";
import WorkoutPlans from "./pages/Dashboard/Trainer/WorkoutPlans/WorkoutPlans";
import MetricsDashboard from "./pages/Dashboard/MetricsPage/MetricsPage";
import AdminDashboard from "./pages/Dashboard/Admin/AdminDashboard/AdminDashboard";
import { storeUserData } from "./utils/AuthDataUtils";
import PrepaymentManagement from "./pages/Dashboard/Admin/PrePaymentMembers/PrePaymentmMembers";
import AdminSettings from "./pages/Dashboard/Admin/Settings/Settings";
import { useUserContext } from "./context/UserContext";
import LostLeadsManagement from "./pages/Dashboard/Admin/LostLeads/LostLeads";
import PostPaymentManagement from "./pages/Dashboard/Admin/PostPaymentManagement/PostPaymentManagement";
import Feedback from "./pages/Dashboard/Admin/Feedback/Feedback";
import Offer from "./pages/Dashboard/Admin/Offers/Offers";
import VendorManagement from "./pages/Dashboard/Admin/VendorManagement/VendorManagement";
import InventoryManagement from "./pages/Dashboard/Admin/InventoryManagement/InventoryManagement";
import Tasks from "./pages/Dashboard/Admin/Tasks/Tasks";
import Survey from "./pages/Dashboard/Admin/Survey/Survey";
import Remainder from "./pages/Dashboard/Admin/Remainder/Remainder";
import Wallet from "./pages/Dashboard/Admin/Wallet/Wallet";
import BookingClass from "./pages/Dashboard/Admin/BookingClass/BookingClass";
import EngagementManagement from "./pages/Dashboard/Admin/EngagementManagement/EngagementManagement";
import Orders from "./pages/Dashboard/Admin/Orders/Orders";
import VendorOrders from "./pages/VendorOrders/VendorOrders";

const ProtectedRoute: React.FC<{ isAllowed: boolean; redirectTo: string }> = ({
  isAllowed,
  redirectTo,
}) => {
  return isAllowed ? <Outlet /> : <Navigate to={redirectTo} />;
};

const AppRoutes: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    setUserId,
    setUsername,
    setRoleId,
    setUserRole,
    userRole,
    setIsAuthenticated,
    isAuthenticated,
    hasLoggedOut,
    setHasLoggedOut,
  } = useUserContext();

  useEffect(() => {
  
    const publicPages = [
      "/terms-of-service",
      "/privacy-policy",
      "/vendor-orders",
    ];

    const checkAndNavigate = () => {
      const token = Cookies.get("access_token");
      const role = Cookies.get("user_role");
      setUserRole(role);

      if (!token || !role) {
        setIsAuthenticated(false);
        if (!publicPages.includes(location.pathname)) {
          navigate("/login", { replace: true });
        }
        return;
      }

      if (isAuthenticated && !!userRole && !hasLoggedOut) {
        setHasLoggedOut(true);

        const roleToRoute: { [key: string]: string } = {
          "finance manager": "/dashboard/finance-dashboard",
          "center manager": "/dashboard/center-manager-dashboard",
          fom: "/dashboard/fom-dashboard",
          admin: "/dashboard/admin-dashboard",
          owner: "/dashboard/owner-dashboard",
          trainer: "/dashboard/trainer-dashboard",
        };

        const route = roleToRoute[userRole];
        if (route && location.pathname !== route) {
          navigate(route, { replace: true });
        }
      }

      if (isAuthenticated === null && !hasLoggedOut) {
        setHasLoggedOut(true);
        apiGet(API.VERIFY_TOKEN_API)
          .then((response) => {
            if (response?.status?.code === 1000) {
              const { role: userRole, roleId, name, id } = response?.data || {};
              setUserRole(userRole);
              setIsAuthenticated(true);

              storeUserData(
                {
                  roleId: roleId,
                  username: name,
                  userId: id,
                },
                setRoleId,
                setUserId,
                setUsername
              );

              console.log("user data", { roleId, name, id });

              const roleToRoute: { [key: string]: string } = {
                "finance manager": "/dashboard/finance-dashboard",
                "center manager": "/dashboard/center-manager-dashboard",
                fom: "/dashboard/fom-dashboard",
                admin: "/dashboard/admin-dashboard",
                owner: "/dashboard/owner-dashboard",
                trainer: "/dashboard/trainer-dashboard",
              };

              const expectedRoute = roleToRoute[userRole];
              if (
                expectedRoute &&
                !location.pathname.startsWith(expectedRoute)
              ) {
                navigate(expectedRoute, { replace: true });
              }
            } else {
              throw new Error("Token verification failed");
            }
          })
          .catch(() => {
            setIsAuthenticated(false);
            if (!publicPages.includes(location.pathname)) {
              navigate("/login", { replace: true });
            }
          });
      }
    };

    checkAndNavigate();
  }, [location.pathname, isAuthenticated, navigate, userRole]);

  if (isAuthenticated === null) {
    return <div>Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/terms-of-service" element={<TermsOfService />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/vendor-orders" element={<VendorOrders />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute
            isAllowed={isAuthenticated && !!userRole}
            redirectTo="/login"
          />
        }
      >
        {userRole === "trainer" && (
          <Route path="trainer-dashboard/*" element={<TrainerDashboard />}>
            <Route path="view-schedule" element={<CalendarPage />} />
            <Route path="create-session" element={<CreateSession />} />
            <Route path="workout-library" element={<WorkoutLibrary />} />
            <Route path="workout-plans" element={<WorkoutPlans />} />
            <Route path="metrics" element={<MetricsDashboard />} />
            <Route path="" element={<Navigate to="view-schedule" replace />} />
          </Route>
        )}

        {userRole === "admin" && (
          <Route path="admin-dashboard/*" element={<AdminDashboard />}>
            <Route
              path="pre-payment-management"
              element={<PrepaymentManagement />}
            />
            <Route path="lost-leads" element={<LostLeadsManagement />} />
            <Route
              path="post-payment-management"
              element={<PostPaymentManagement />}
            />
            <Route path="feedback" element={<Feedback />} />
            <Route path="offers/*" element={<Offer />} />
            <Route path="survey/*" element={<Survey />} />
            <Route path="vendor-management" element={<VendorManagement />} />
            <Route path="inventory" element={<InventoryManagement />} />
            <Route path="tasks/" element={<Tasks />} />
            <Route path="remainder/" element={<Remainder />} />
            <Route path="wallet" element={<Wallet />} />
            <Route path="Booking-class" element={<BookingClass />} />
            <Route path="Orders" element={<Orders onBack={function (): void {
              throw new Error("Function not implemented.");
            } } />} />
            <Route
              path="Engagement-Management"
              element={<EngagementManagement />}
            />

            <Route path="admin-settings" element={<AdminSettings />} />
            <Route path="" element={<Navigate to="dashboard" replace />} />
          </Route>
        )}
      </Route>
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
};

export default AppRoutes;