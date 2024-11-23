// import React from "react";
// import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// import "./App.css";
// import Login from "./login";
// import TermsOfService from "./terms";
// import PrivacyPolicy from "./policy";
// import TrainerDashboard from "./trainerDashboard";

// console.log("app");
// const App: React.FC = () => {
//   return (
//     <BrowserRouter>
//       <Routes>
//         <Route path="/" element={<Navigate to="/login" replace />} />
//         <Route path="/login" element={<Login />} />
//         <Route path="/terms-of-service" element={<TermsOfService />} />
//         <Route path="/privacy-policy" element={<PrivacyPolicy />} />
//         <Route path="/trainer-dashboard" element={<TrainerDashboard />} />
//       </Routes>
//     </BrowserRouter>
//   );
// };

// export default App;



import React from "react";
import { BrowserRouter } from "react-router-dom";
import "./App.css";
import AppRoutes from "./routes"; 


console.log('app');
const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
};

export default App;
