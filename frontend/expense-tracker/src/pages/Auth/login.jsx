import { useState } from "react";
import AuthLayout from "../../components/layouts/AuthLayout";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Input from "../../components/Inputs/Input";
import { validateEmail } from "../../utils/helper";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import { useUser } from "../../context/UserContextObject";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const { updateUser } = useUser();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (e) => {
    e.preventDefault();

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setError("Please enter the email address.");
      return;
    }

    if (!validateEmail(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setError("Please enter the password.");
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const response = await axiosInstance.post(API_PATHS.AUTH.LOGIN, {
        email: trimmedEmail,
        password,
      });
      const { token, user } = response.data;

      if (token) {
        localStorage.setItem("token", token);
        updateUser(user);
        const redirectTo = location.state?.from?.pathname || "/dashboard";
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.code === "ERR_NETWORK" || !err.response) {
        setError("Network Error: Is the backend server running?");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="lg:w-[70%] w-full flex flex-col justify-center">
        <h3 className="text-xl font-semibold text-[var(--text-main)]">
          Welcome Back
        </h3>
        <p className="text-xs text-[var(--text-muted)] mt-1.5 mb-6">
          Please enter your details to log in
        </p>

        <form noValidate onSubmit={handleLogin}>
          <Input
            value={email}
            onChange={({ target }) => {
              setEmail(target.value);
              if (error) setError(null);
            }}
            label="Email Address"
            placeholder="john@example.com"
            type="email"
            autoComplete="email"
          />

          <Input
            value={password}
            onChange={({ target }) => {
              setPassword(target.value);
              if (error) setError(null);
            }}
            label="Password"
            placeholder="Min 8 Characters"
            type="password"
            autoComplete="current-password"
          />

          {error && <p className="text-red-500 text-xs pb-2.5">{error}</p>}

          <button type="submit" className="btn-primary" disabled={isLoading}>
            {isLoading ? "Logging In..." : "LOGIN"}
          </button>

          <p className="text-[13px] text-[var(--text-secondary)] mt-3">
            Don&apos;t have an account?{" "}
            <Link className="font-medium text-primary underline" to="/signup">
              Sign Up
            </Link>
          </p>
        </form>
      </div>
    </AuthLayout>
  );
};

export default Login;
