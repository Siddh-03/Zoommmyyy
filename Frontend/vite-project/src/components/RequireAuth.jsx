import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/auth";
import PageLoader from "./PageLoader";

// Renders its children for signed-in users and sends everyone else to /auth.
export default function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <PageLoader label="Checking your session" />;
  }

  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location.pathname }} />;
  }

  return children;
}
