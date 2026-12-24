import { useState } from "react";
import AuthLayout from "../../components/layouts/AuthLayout";
import { Link, useNavigate } from "react-router-dom";
import Input from "../../components/Inputs/Input";
import { validateEmail } from "../../utils/helper";
import ProfilePhotoSelector from "../../components/Inputs/ProfilePhotoSelector";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import { useUser } from "../../context/UserContextObject";

const SignUp = () => {
  const [profilePic, setProfilePic] = useState(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const { updateUser } = useUser();
  const navigate = useNavigate();

  const handleSignUp = async (e) => {
    e.preventDefault();

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError("Please enter your full name.");
      return;
    }
    if (!trimmedEmail) {
      setError("Please enter the email address.");
      return;
    }
    if (!validateEmail(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password || password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      let response;
      if (profilePic) {
        const formData = new FormData();
        formData.append("fullName", trimmedName);
        formData.append("email", trimmedEmail);
        formData.append("password", password);
        formData.append("image", profilePic);

        response = await axiosInstance.post(API_PATHS.AUTH.REGISTER, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        response = await axiosInstance.post(API_PATHS.AUTH.REGISTER, {
          fullName: trimmedName,
          email: trimmedEmail,
          password,
        });
      }

      const { token, user } = response.data;

      if (token) {
        localStorage.setItem("token", token);
        updateUser(user);
        navigate("/dashboard", { replace: true });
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
      <div className="w-full flex flex-col justify-center">
        <h3 className="text-xl font-semibold text-[var(--text-main)]">
          Create an Account
        </h3>
        <p className="text-xs text-[var(--text-muted)] mt-1.5 mb-6">
          Join Zen Wealth today by entering your details below.
        </p>

        <form noValidate onSubmit={handleSignUp}>
          <ProfilePhotoSelector image={profilePic} setImage={setProfilePic} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
            <Input
              value={fullName}
              onChange={({ target }) => {
                setFullName(target.value);
                if (error) setError(null);
              }}
              label="Full Name"
              placeholder="John Doe"
              type="text"
              autoComplete="name"
            />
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

            <div className="md:col-span-2">
              <Input
                value={password}
                onChange={({ target }) => {
                  setPassword(target.value);
                  if (error) setError(null);
                }}
                label="Password"
                placeholder="Min 8 Characters"
                type="password"
                autoComplete="new-password"
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-xs pb-2.5">{error}</p>}

          <button type="submit" className="btn-primary" disabled={isLoading}>
            {isLoading ? "Signing Up..." : "Sign Up"}
          </button>

          <p className="text-[13px] text-[var(--text-secondary)] mt-3">
            Already have an account?{" "}
            <Link className="font-medium text-primary underline" to="/login">
              Login
            </Link>
          </p>
        </form>
      </div>
    </AuthLayout>
  );
};

export default SignUp;
