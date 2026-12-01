import React, { createContext, useState, useEffect } from "react";
import { loginUser, googleLoginUser, logoutUser } from "../services/authService";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const name = localStorage.getItem("name");

    if (token && role) {
      setUser({ token, role, name });
    }
  }, []);

  const setAuthSession = (data) => {
    if (data && data.token) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);
      localStorage.setItem("name", data.name);
      setUser({
        token: data.token,
        role: data.role,
        name: data.name,
      });
    }
  };

  // ✅ FIXED: use username instead of email
  const login = async (username, password) => {
    try {
      const data = await loginUser(username, password);

      if (data.token) {
        setAuthSession(data);
      }

      return data;
    } catch (error) {
      return { message: "Login failed" };
    }
  };

  const googleLogin = async (credential) => {
    try {
      const data = await googleLoginUser(credential);

      if (data && data.token) {
        setAuthSession(data);
      }

      return data;
    } catch (error) {
      return { message: "Unable to connect with server for Google Sign-In." };
    }
  };

  const logout = () => {
    logoutUser();
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, googleLogin, setAuthSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
};