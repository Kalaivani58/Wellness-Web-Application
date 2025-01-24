import React, { createContext, useContext, useState } from "react";

interface UserContextProps {
  roleId: number | null;
  setRoleId: (id: number) => void;
  userId: number | null;
  setUserId: (id: number) => void;
  username: string | null;
  setUsername: (name: string) => void;
  unreadCount : number | undefined;
  setUnreadCount: (value: number) => void;
  isSidebarOpen : boolean | null;
  setIsSidebarOpen : (value : boolean) => void;
}

const UserContext = createContext<UserContextProps | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [roleId, setRoleId] = useState<number | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState<number | undefined>(undefined);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean | null>(false);

  return (
    <UserContext.Provider value={{ roleId, setRoleId, username, setUsername, userId, setUserId, unreadCount, setUnreadCount, isSidebarOpen, setIsSidebarOpen }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUserContext = (): UserContextProps => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("Ensure that the app entry point is wrapped with <UserProvider>.");
  }
  return context;
};
