import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

const PoliceOfficerProtectedRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || user?.role !== "police_officer") {
    return <Navigate to="/police/login" replace state={{ from: location }} />;
  }

  return children;
};

export default PoliceOfficerProtectedRoute;
