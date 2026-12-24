import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { SIDE_MENU_DATA } from "../../utils/data";
import { useUser } from "../../context/UserContextObject";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import CharAvatar from "../Cards/CharAvatar";
import Modal from "../Modal";

const SideMenu = ({ activeMenu, onNavigate }) => {
  const { user, clearUser } = useUser();
  const [showLogoutAlert, setShowLogoutAlert] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const handleClick = (route) => {
    if (route === "logout") {
      setShowLogoutAlert(true);
      return;
    }

    navigate(route);
    onNavigate?.();
  };

  const handleLogout = async () => {
    try {
      await axiosInstance.post(API_PATHS.AUTH.LOGOUT);
    } catch {
      // Clear local session even if server logout call fails
    } finally {
      clearUser();
      onNavigate?.();
      navigate("/login", { replace: true });
    }
  };

  return (
    <aside className="w-64 h-[calc(100vh-61px)] bg-[var(--surface-card)] border-r border-[var(--border-default)] p-5 sticky top-[61px] z-20 flex flex-col justify-between overflow-y-auto">
      <div>
        <div className="flex flex-col items-center justify-center gap-3 mt-3 mb-7">
          {user?.profileImageUrl ? (
            <img
              src={user.profileImageUrl}
              alt={user.fullName || "Profile"}
              className="w-20 h-20 bg-[var(--surface-subtle)] rounded-full object-cover border border-[var(--border-default)]"
            />
          ) : (
            <CharAvatar
              fullName={user?.fullName || ""}
              width="w-20"
              height="h-20"
              fontSize="text-xl"
            />
          )}
          <div className="text-center">
            <h5 className="text-[var(--text-main)] font-medium leading-6">
              {user?.fullName || "User"}
            </h5>
            {user?.email && (
              <p className="text-xs text-[var(--text-muted)] truncate max-w-[200px]">
                {user.email}
              </p>
            )}
          </div>
        </div>

        <nav aria-label="Main navigation" className="space-y-2">
          {SIDE_MENU_DATA.map((item) => {
            const isActive =
              item.path !== "logout" &&
              (activeMenu === item.label || location.pathname === item.path);

            return (
              <button
                type="button"
                key={item.id}
                className={`w-full flex items-center gap-4 text-[15px] py-3 px-5 rounded-xl transition-colors cursor-pointer ${
                  isActive
                    ? "text-white bg-primary shadow-sm shadow-purple-500/20 font-medium"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-main)]"
                }`}
                onClick={() => handleClick(item.path)}
              >
                <item.icon className="text-xl shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-[var(--border-default)] text-center">
        <p className="text-[11px] font-medium text-[var(--text-muted)] tracking-wide">
          ZEN WEALTH • PERSONAL FINANCE
        </p>
      </div>

      <Modal
        isOpen={showLogoutAlert}
        onClose={() => setShowLogoutAlert(false)}
        title="Logout Confirmation"
      >
        <div className="p-1 text-left">
          <p className="text-sm text-[var(--text-secondary)] leading-6">
            Are you sure you want to log out of your account?
          </p>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              className="px-4 py-2 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-main)] rounded-lg hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
              onClick={() => setShowLogoutAlert(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-violet-600 rounded-lg shadow-md transition-colors cursor-pointer"
              onClick={() => {
                setShowLogoutAlert(false);
                handleLogout();
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </Modal>
    </aside>
  );
};

export default SideMenu;
