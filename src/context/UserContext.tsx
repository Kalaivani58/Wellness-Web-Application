import React, { createContext, useContext, useState } from "react";

interface UserContextProps {
  roleId: number | null;
  setRoleId: (id: number) => void;
  userRole: string | undefined;
  setUserRole: (role: string | undefined) => void;
  userId: number | null;
  setUserId: (id: number) => void;
  username: string | null;
  setUsername: (name: string) => void;
  unreadCount: number | undefined;
  setUnreadCount: (value: number) => void;
  isAuthenticated: boolean | null;
  setIsAuthenticated: (value: boolean) => void;
  hasLoggedOut: boolean;
  setHasLoggedOut: (state: boolean) => void;
}

const UserContext = createContext<UserContextProps | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [roleId, setRoleId] = useState<number | null>(null);
  const [userRole, setUserRole] = useState<string | undefined>(undefined);
  const [userId, setUserId] = useState<number | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState<number | undefined>(undefined);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [hasLoggedOut, setHasLoggedOut] = useState(false);

  return (
    <UserContext.Provider
      value={{
        roleId,
        setRoleId,
        userRole,
        setUserRole,
        username,
        setUsername,
        userId,
        setUserId,
        unreadCount,
        setUnreadCount,
        isAuthenticated,
        setIsAuthenticated,
        hasLoggedOut,
        setHasLoggedOut,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUserContext = (): UserContextProps => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error(
      "Ensure that the app entry point is wrapped with <UserProvider>."
    );
  }
  return context;
};
