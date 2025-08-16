import { Navigate } from "react-router-dom";

const AdminProtectedRoute = ({ children }) => {
  const role = sessionStorage.getItem("admin_role");

  if (role === "admin" || role === "police") {
    return children;
  }

  return <Navigate to="/admin" replace />;
};

export default AdminProtectedRoute;
