import React from "react";
import { BrowserRouter } from "react-router-dom";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import "./App.scss";
import AppRoutes from "./routes";
import { ThemeProvider, StyledEngineProvider } from "@mui/material/styles";
import theme from "./theme";
import { UserProvider } from "./context/UserContext";
import { WorkoutProvider } from "./context/WorkoutContext";
import { MetricProvider } from "./context/MetricContext";

const App: React.FC = () => {
  return (
    <DndProvider backend={HTML5Backend}>
      <MetricProvider>
        <WorkoutProvider>
          <UserProvider>
         
            <StyledEngineProvider injectFirst>
              <ThemeProvider theme={theme}>
                <BrowserRouter>
                  <AppRoutes />
                </BrowserRouter>
              </ThemeProvider>
            </StyledEngineProvider>
          </UserProvider>
        </WorkoutProvider>
      </MetricProvider>
    </DndProvider>
  );
};

export default App;