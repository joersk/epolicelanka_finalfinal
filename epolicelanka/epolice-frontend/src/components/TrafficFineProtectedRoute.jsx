import { Navigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import { useEffect, useState } from "react";
import axios from "axios";

const TrafficFineProtectedRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [branch, setBranch] = useState(user?.branch || null);
  const [checking, setChecking] = useState(!user?.branch); // only check if branch missing

  // 1) If not logged in → redirect to police login
  if (!isAuthenticated) {
    return <Navigate to="/police/login" replace />;
  }

  // 2) If branch not available in context, fetch it
  useEffect(() => {
    const fetchBranch = async () => {
      if (branch) return; // already have it
      try {
        const res = await axios.get("http://localhost:8000/auth/me", {
          withCredentials: true,
        });
        const b = res.data?.user?.branch || null;
        setBranch(b);
      } catch (err) {
        console.error("Failed to fetch branch:", err?.message);
      } finally {
        setChecking(false);
      }
    };
    if (!branch) fetchBranch();
  }, [branch]);

  // 3) While checking branch → show loader
  if (checking) {
    return (
      <div className="p-6 text-center text-gray-600">
        Verifying permission...
      </div>
    );
  }

  // 4) If no branch or wrong branch → block access
  if (!branch || branch !== "Traffic Fine Branch") {
    alert("Access denied: Only Traffic Fine Branch officers can issue fines.");
    return <Navigate to="/police/dashboard" replace />;
  }

  // 5) Allowed
  return children;
};

export default TrafficFineProtectedRoute;