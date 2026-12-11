import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Spinner } from "./ui";

// Shows a page only to signed-in users (and admins, if adminOnly).
// This is a UX guard only: the API and the database enforce the real security.
export function ProtectedRoute({ children, adminOnly = false }: { children: ReactNode; adminOnly?: boolean }) {
  const { session, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner label="جاري تحميل..." />;
  if (!session) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (!profile) return <Spinner label="جاري تحميل الملف الشخصي..." />;
  if (adminOnly && profile.role !== "admin") return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}
