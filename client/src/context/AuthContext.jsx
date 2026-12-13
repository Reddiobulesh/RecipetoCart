import { useEffect, useState } from "react";
import api from "../services/api";
import { AuthContext } from "./auth-context";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore logged-in user when application starts
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/users/profile");
        setUser(response.data.user);
      } catch {
        localStorage.removeItem("token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  // Register customer
  const register = async (userData) => {
    const response = await api.post("/auth/register", userData);

    return response.data;
  };

  // Login customer or admin
  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const { token, user: userData } = response.data;

    localStorage.setItem("token", token);
    setUser(userData);

    return userData;
  };

  // Set auth session directly after OTP verification
  const setAuthSession = (token, userData) => {
    localStorage.setItem("token", token);
    setUser(userData);
  };

  // Update profile
  const updateProfile = async (profileData) => {
    const response = await api.put("/users/profile", profileData);
    setUser(response.data.user);
    return response.data;
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        login,
        logout,
        setAuthSession,
        updateProfile,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === "admin",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

