import { useId, useState } from "react";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";

const Input = ({ value, onChange, placeholder, label, type, error, ...rest }) => {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = useId();

  const toggleShowPassword = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <div>
      {label && (
        <label
          htmlFor={inputId}
          className="text-[13px] font-medium text-[var(--text-secondary)]"
        >
          {label}
        </label>
      )}

      <div
        className={`input-box ${
          error ? "border-red-500 focus-within:border-red-500" : ""
        }`}
      >
        <input
          id={inputId}
          type={
            type === "password" ? (showPassword ? "text" : "password") : type
          }
          placeholder={placeholder}
          className="w-full bg-transparent outline-none text-[var(--text-main)] placeholder:text-[var(--text-muted)]"
          value={value}
          onChange={onChange}
          aria-invalid={Boolean(error)}
          {...rest}
        />

        {type === "password" && (
          <button
            type="button"
            onClick={toggleShowPassword}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="text-[var(--text-muted)] hover:text-primary transition-colors cursor-pointer shrink-0"
          >
            {showPassword ? (
              <FaRegEye size={18} className="text-primary" />
            ) : (
              <FaRegEyeSlash size={18} />
            )}
          </button>
        )}
      </div>

      {error && <p className="text-red-500 text-xs -mt-2 mb-3">{error}</p>}
    </div>
  );
};

export default Input;
