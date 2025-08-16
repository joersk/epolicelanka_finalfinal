import React from "react";
import { Navigate } from "react-router-dom";

const PoliceProtectedRoute = ({ children }) => {
  const role = sessionStorage.getItem("app_role");
  if (role !== "police_officer") {
    return <Navigate to="/police/login" replace />;
  }
  return children;
};

export default PoliceProtectedRoute;
