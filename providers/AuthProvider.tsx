import createContextHook from "@nkzw/create-context-hook";
import { useState } from "react";

interface User {
  id: string;
  employeeId: string;
  name: string;
  route: string;
  vehicleId: string;
}

export const [AuthProvider, useAuth] = createContextHook(() => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const login = (userData: User) => {
    setUser(userData);
    setIsAuthenticated(true);
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
  };

  return {
    user,
    setUser,
    isAuthenticated,
    login,
    logout,
  };
});
