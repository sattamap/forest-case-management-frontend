
import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import AuthContext from "./auth-context";
import authService from "../services/auth.service";

import type {
  AuthUser,
  LoginCredentials,
} from "../types/auth.types";

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const getCurrentUser = async (): Promise<void> => {
    const response = await authService.getMe();
    setUser(response.data.user);
  };

  const refreshUser = async (): Promise<void> => {
    try {
      await getCurrentUser();
    } catch {
      try {
        await authService.refresh();
        await getCurrentUser();
      } catch {
        setUser(null);
      }
    }
  };

  const login = async (
    credentials: LoginCredentials
  ): Promise<void> => {
    const response = await authService.login(credentials);
    setUser(response.data.user);
  };

  const logout = async (): Promise<void> => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        await refreshUser();
      } finally {
        setIsLoading(false);
      }
    };

    void initializeAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
