import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { HiOutlineMenu, HiOutlineX } from "react-icons/hi";
import SideMenu from "./SideMenu";
import ThemeToggle from "../ThemeToggle";

const Navbar = ({ activeMenu }) => {
  const [openPath, setOpenPath] = useState(null);
  const location = useLocation();
  const openSideMenu = openPath === location.pathname;

  useEffect(() => {
    if (!openSideMenu) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpenPath(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [openSideMenu]);

  return (
    <header className="flex bg-[var(--surface-card)] border-b border-[var(--border-default)] backdrop-blur-sm py-3.5 px-5 md:px-7 sticky top-0 z-30 justify-between items-center h-[61px]">
      <div className="flex items-center gap-4">
        <button
          type="button"
          className="block lg:hidden text-[var(--text-main)] p-1 rounded-lg hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
          aria-label={
            openSideMenu ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={openSideMenu}
          onClick={() =>
            setOpenPath((prev) =>
              prev === location.pathname ? null : location.pathname,
            )
          }
        >
          {openSideMenu ? (
            <HiOutlineX className="text-2xl" />
          ) : (
            <HiOutlineMenu className="text-2xl" />
          )}
        </button>

        <h2 className="text-lg font-semibold tracking-tight text-[var(--text-main)]">
          Zen Wealth
        </h2>
      </div>

      <ThemeToggle />

      {openSideMenu && (
        <>
          <div
            className="fixed inset-0 top-[61px] bg-black/40 backdrop-blur-[1px] z-40 lg:hidden"
            aria-hidden="true"
            onClick={() => setOpenPath(null)}
          />
          <div className="fixed left-0 top-[61px] z-50 lg:hidden shadow-2xl">
            <SideMenu
              activeMenu={activeMenu}
              onNavigate={() => setOpenPath(null)}
            />
          </div>
        </>
      )}
    </header>
  );
};

export default Navbar;
