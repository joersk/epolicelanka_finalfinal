import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get("http://localhost:8000/auth/me", {
          withCredentials: true,
        });

        const userData = res.data.user;

        if (userData && userData.role) {
          setIsAuthenticated(true);
          setUser(userData);

          // Set app_role only if not admin
          if (userData.role !== "admin") {
            sessionStorage.setItem("app_role", userData.role);
          }
        } else {
          handleLogoutFallback();
        }
      } catch (error) {
        console.warn("Session check failed. Clearing app_role.", error);
        handleLogoutFallback();
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const handleLogoutFallback = () => {
    setIsAuthenticated(false);
    setUser(null);
    sessionStorage.removeItem("app_role");
  };

  const login = (userData) => {
    if (userData && userData.role) {
      setIsAuthenticated(true);
      setUser(userData);

      if (userData.role !== "admin") {
        sessionStorage.setItem("app_role", userData.role);
      }
    }
  };

  const logout = async () => {
    try {
      await axios.post("http://localhost:8000/auth/logout", {}, {
        withCredentials: true,
      });
    } catch (err) {
      console.error("Logout failed", err);
    } finally {
      setIsAuthenticated(false);
      setUser(null);
      sessionStorage.removeItem("app_role");
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
