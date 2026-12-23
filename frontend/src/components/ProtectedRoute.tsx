import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAdminSession } from "../hooks/usePortfolio";
import { getStoredToken, setStoredToken } from "../services/api";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const location = useLocation();
  const token = getStoredToken();
  const { data: admin, isLoading, isError } = useAdminSession();

  if (!token) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#11151D] px-5 py-3 text-sm text-[#929BAA]">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#D98245]" />
          Verifying administrator session...
        </div>
      </div>
    );
  }

  if (isError || !admin) {
    setStoredToken(null);
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}
