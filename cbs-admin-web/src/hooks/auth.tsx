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
  const { post } = useAjax();
  const navigate = useNavigate();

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

  /** Throws an Error with a user-friendly message when login fails. */
  const login = async (username: string, password: string) => {
    let response;
    try {
      response = await post("auth/login", { identifier: username, password }, false);
    } catch {
      throw new Error("Could not reach the server. Please try again.");
    }
    if (!response.token) throw new Error(response.error || "Login failed");

    // useAjax reads the token from sessionStorage, so store it before the next request.
    sessionStorage.setItem(STORAGE_KEY, response.token);

    try {
      const userInfo = await post("auth/get-user-info");
      if (!userInfo.user) throw new Error(userInfo.error);
      sessionStorage.setItem(USER_KEY, JSON.stringify(userInfo.user));
      setUsername(userInfo.user.username ?? "");
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
      throw new Error("Could not load your account. Please try again.");
    }

    // Set last: this redirects to the dashboard, which reads the stored user.
    setToken(response.token);
  };

  const logout = async () => {
    try {
      await post("auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    }

    sessionStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(USER_KEY);
    setUsername("");
    setToken(null);
    navigate("/login");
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
