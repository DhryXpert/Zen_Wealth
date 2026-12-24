import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useUser } from "../../context/UserContextObject";

const AuthScreenLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-[var(--surface-page)]">
    <div className="flex flex-col items-center gap-3">
      <div className="w-9 h-9 rounded-full border-3 border-primary/30 border-t-primary animate-spin" />
      <p className="text-sm font-medium text-[var(--text-muted)]">
        Verifying your session...
      </p>
    </div>
  </div>
);

const ProtectedRoute = () => {
  const { user, isAuthLoading } = useUser();
  const location = useLocation();

  if (isAuthLoading) {
    return <AuthScreenLoader />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
