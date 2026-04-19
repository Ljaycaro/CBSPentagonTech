import React, { createContext, useContext, useEffect, useState } from "react";
import { useAjax } from "./useAjax";
import { useNavigate } from "react-router-dom";

type AuthContextType = {
  token: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  user : string
};

const STORAGE_KEY = "auth_token";
const USER_KEY = "auth_user";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const [username, setUsername] = useState<string>(() => {
    try {
      const userObject = JSON.parse(sessionStorage.getItem(USER_KEY) ?? 'null');
      return userObject?.username || "";
    } catch (e) {
      return "";
    }
  });

  useEffect(() => {
    try {
      if (token) {
        sessionStorage.setItem(STORAGE_KEY, token);
      } else {
        sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch {}
  }, [token]);

  const login = async (username: string, password: string) => {
    const { post, get } = useAjax();

    try {
      const loginResponse = await post(`auth/login`, { identifier: username, password }, false);

      if (!loginResponse.token) throw new Error("Login failed");

      setToken(loginResponse.token);

      //set token immedietely to ensure sendRequest includes it in the header
      sessionStorage.setItem(STORAGE_KEY, loginResponse.token);

      const userInfo = await post(`auth/get-user-info`,  { token: loginResponse.token });
      console.log(userInfo);
      sessionStorage.setItem(USER_KEY, JSON.stringify(userInfo.user));

      const userType = await get("auth/get-user-type");
      console.log(userType);

    } catch (error) {
      console.error("Login error:", error);
    }
  };

  const logout = async () => {
    
    const { post } = useAjax();

    try { 
      await post(`auth/logout`, {});
    } catch (error) {
      console.error("Logout error:", error);
    }

    sessionStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(USER_KEY);
    setToken(null);

    const nav = useNavigate();
    nav("/login");

  };

  return (
    <AuthContext.Provider
      value={{
        token,
        login,
        logout,
        isAuthenticated: !!token,
        user: username
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
