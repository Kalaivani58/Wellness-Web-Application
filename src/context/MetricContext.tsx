import React, { createContext, useContext, ReactNode } from "react";


interface MetricContextProps {
  measureOptions: { id: number; name: string }[];
}

const MetricContext = createContext<MetricContextProps | undefined>(undefined);

export const MetricProvider: React.FC<{ children: ReactNode }> = ({ children }) => {

  const measureOptions = [
    { id: 1, name: "Percentage" },
    { id: 2, name: "Score" },
  ];
  

  return (
    <MetricContext.Provider value={{measureOptions}}>
      {children}
    </MetricContext.Provider>
  );
};

export const useMetricContext = (): MetricContextProps => {
  const context = useContext(MetricContext);
  if (!context) {
    throw new Error(
      "Ensure that the app entry point is wrapped with <WorkoutProvider>."
    );
  }
  return context;
};
