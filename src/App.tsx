import React from "react";
import { BrowserRouter } from "react-router-dom";
import "./App.scss";
import AppRoutes from "./Routes";
import { ThemeProvider } from "@mui/material";
import theme from "./Theme";
import { UserProvider } from "./context/UserContext";

const App: React.FC = () => {
  return (
    <UserProvider>
      <ThemeProvider theme={theme}>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </ThemeProvider>
    </UserProvider>
  );
};

export default App;
