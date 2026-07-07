import React, { createContext, useContext, useEffect } from "react";
import { useAuth as useClerkAuth } from "@clerk/clerk-react";
import api from "../services/api";

interface AuthContextType {
  getToken: () => Promise<string | null>;
  userId: string | null;
  isLoaded: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { getToken, userId, isLoaded } = useClerkAuth();

  useEffect(() => {
    // Add interceptor to dynamically inject the Clerk token into all axios calls
    const interceptor = api.interceptors.request.use(
      async (config) => {
        try {
          const token = await getToken();
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          } else {
            const localToken = localStorage.getItem("token");
            if (localToken) {
              config.headers.Authorization = `Bearer ${localToken}`;
            }
          }
        } catch (error) {
          console.error("Error setting auth headers:", error);
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.request.eject(interceptor);
    };
  }, [getToken]);

  const value: AuthContextType = {
    getToken: async () => {
      try {
        return await getToken();
      } catch {
        return localStorage.getItem("token") || null;
      }
    },
    userId: userId || null,
    isLoaded,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
