import { ResponsiveStyleValue, SystemStyleObject, Theme } from "@mui/system";
import React, { createContext, useContext, useState, ReactNode } from "react";

type CssVariableType = string;
type BackgroundColor = string;

interface Subcategory {
  id: number;
  name: string;
}

interface WorkoutContextProps {
  subcategories: Subcategory[];
  setSubcategories: (subcategories: Subcategory[]) => void;
  levelOptions: {
    color: SystemStyleObject<Theme> | CssVariableType | ((theme: Theme) => string | number | SystemStyleObject<Theme>) | ResponsiveStyleValue<readonly string[] | BackgroundColor | undefined> | ((theme: Theme) => ResponsiveStyleValue<readonly string[] | BackgroundColor | undefined>); id: number; name: string
  }[];
  categoryOptions: { id: number; name: string }[];
  workoutType: { id: number; type: string }[];
}

const WorkoutContext = createContext<WorkoutContextProps | undefined>(undefined);

export const WorkoutProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);

  const levelOptions = [
    { id: 1, name: "Beginner", color: "red" },
    { id: 2, name: "Intermediate", color: "yellow" },
    { id: 3, name: "Advanced", color: "green" },
  ];

  const categoryOptions = [
    { id: 1, name: "Personal Training" },
    { id: 2, name: "General Training" },
  ];

  const workoutType = [
    { id: 1, type: "Primary" },
    { id: 2, type: "Secondary" }
  ];

  return (
    <WorkoutContext.Provider value={{ subcategories, setSubcategories, levelOptions, categoryOptions, workoutType }}>
      {children}
    </WorkoutContext.Provider>
  );
};

export const useWorkoutContext = (): WorkoutContextProps => {
  const context = useContext(WorkoutContext);
  if (!context) {
    throw new Error(
      "Ensure that the app entry point is wrapped with <WorkoutProvider>."
    );
  }
  return context;
};