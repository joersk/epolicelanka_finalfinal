import React from "react";
import { Navigate } from "react-router-dom";

const CitizenProtectedRoute = ({ children }) => {
  const role = sessionStorage.getItem("app_role");
  const isCitizenLoggedIn = role === "citizen";

  if (!isCitizenLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default CitizenProtectedRoute;
