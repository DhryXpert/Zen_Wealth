import { Navigate, Outlet } from "react-router-dom";
import { useUser } from "../../context/UserContextObject";

const PublicRoute = () => {
  const { user, isAuthLoading } = useUser();

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--surface-page)]">
        <div className="w-9 h-9 rounded-full border-3 border-primary/30 border-t-primary animate-spin" />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default PublicRoute;
