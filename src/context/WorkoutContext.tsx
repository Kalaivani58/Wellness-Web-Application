import React, { createContext, useContext, useState, ReactNode } from "react";

interface Subcategory {
  id: number;
  name: string;
}

interface WorkoutContextProps {
  subcategories: Subcategory[];
  setSubcategories: (subcategories: Subcategory[]) => void;
  levelOptions: { id: number; name: string }[];
  categoryOptions: { id: number; name: string }[];
}

const WorkoutContext = createContext<WorkoutContextProps | undefined>(undefined);

export const WorkoutProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);

  const levelOptions = [
    { id: 1, name: "Beginner" },
    { id: 2, name: "Intermediate" },
    { id: 3, name: "Advanced" },
  ];
  
  const categoryOptions = [
    { id: 1, name: "Personal Training" },
    { id: 2, name: "General Training" },
  ];

  return (
    <WorkoutContext.Provider value={{ subcategories, setSubcategories, levelOptions, categoryOptions }}>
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
