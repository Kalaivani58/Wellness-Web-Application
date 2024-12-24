import React from "react";
import { BrowserRouter } from "react-router-dom";
import "./App.scss";
import AppRoutes from "./Routes";
import { ThemeProvider } from "@mui/material";
import theme from "./Theme";

const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}> 
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </ThemeProvider>
  );
};

export default App;
