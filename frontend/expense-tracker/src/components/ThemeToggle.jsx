import { useTheme } from "../context/ThemeContextObject";
import { LuSun, LuMoon } from "react-icons/lu";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      }
      title={theme === "dark" ? "Light Mode" : "Dark Mode"}
      className="theme-toggle-btn"
    >
      {theme === "dark" ? <LuSun size={20} /> : <LuMoon size={20} />}
    </button>
  );
}
