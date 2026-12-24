import { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";
import Login from "./pages/Auth/login";
import SignUp from "./pages/Auth/SignUp";
import Home from "./pages/Dashboard/Home";
import Income from "./pages/Dashboard/Income";
import Expense from "./pages/Dashboard/Expense";
import AiChat from "./pages/Dashboard/AiChat";
import NotFound from "./pages/NotFound";
import UserProvider from "./context/userContext";
import { useUser } from "./context/UserContextObject";
import { ThemeProvider } from "./context/ThemeContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import PublicRoute from "./components/auth/PublicRoute";
import { setUnauthorizedHandler } from "./utils/axiosInstance";
import { Toaster } from "react-hot-toast";

const AuthInterceptorBinder = () => {
  const { clearUser } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearUser();
      navigate("/login", { replace: true });
    });

    return () => setUnauthorizedHandler(null);
  }, [clearUser, navigate]);

  return null;
};

const Root = () => {
  const { user, isAuthLoading } = useUser();

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--surface-page)]">
        <div className="w-9 h-9 rounded-full border-3 border-primary/30 border-t-primary animate-spin" />
      </div>
    );
  }

  return user ? (
    <Navigate to="/dashboard" replace />
  ) : (
    <Navigate to="/login" replace />
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <UserProvider>
        <Router>
          <AuthInterceptorBinder />
          <Routes>
            <Route path="/" element={<Root />} />

            <Route element={<PublicRoute />}>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<SignUp />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<Home />} />
              <Route path="/home" element={<Navigate to="/dashboard" replace />} />
              <Route path="/income" element={<Income />} />
              <Route path="/expense" element={<Expense />} />
              <Route path="/ai-chat" element={<AiChat />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
        <Toaster
          toastOptions={{
            className: "",
            style: {
              fontSize: "13px",
            },
          }}
        />
      </UserProvider>
    </ThemeProvider>
  );
};

export default App;
