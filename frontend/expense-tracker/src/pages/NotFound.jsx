import { Link } from "react-router-dom";
import { LuArrowLeft, LuCompass } from "react-icons/lu";
import { useUser } from "../context/UserContextObject";

const NotFound = () => {
  const { user } = useUser();

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-[var(--surface-page)] text-[var(--text-main)]">
      <div className="card max-w-md w-full text-center py-10 px-6">
        <div className="w-14 h-14 rounded-2xl bg-violet-100 dark:bg-violet-500/15 text-primary flex items-center justify-center mx-auto mb-5">
          <LuCompass size={28} />
        </div>
        <p className="text-xs font-semibold tracking-widest uppercase text-primary mb-2">
          404 • Page Not Found
        </p>
        <h1 className="text-2xl font-semibold mb-2">
          We couldn&apos;t find that page
        </h1>
        <p className="text-sm text-[var(--text-muted)] mb-6">
          The route you requested does not exist or may have been moved.
        </p>
        <Link
          to={user ? "/dashboard" : "/login"}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <LuArrowLeft size={16} />
          {user ? "Back to Dashboard" : "Go to Login"}
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
