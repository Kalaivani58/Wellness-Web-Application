import React from "react";
import { BrowserRouter } from "react-router-dom";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import "./App.scss";
import AppRoutes from "./Routes";
import { ThemeProvider } from "@mui/material";
import theme from "./Theme";
import { UserProvider } from "./context/UserContext";
import { WorkoutProvider } from "./context/WorkoutContext";

const App: React.FC = () => {
  return (
    <DndProvider backend={HTML5Backend}>
      <WorkoutProvider>
        <UserProvider>
          <ThemeProvider theme={theme}>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </ThemeProvider>
        </UserProvider>
      </WorkoutProvider>
    </DndProvider>
  );
};

export default App;
