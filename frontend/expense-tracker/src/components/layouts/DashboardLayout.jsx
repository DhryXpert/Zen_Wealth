import Navbar from "./Navbar";
import SideMenu from "./SideMenu";
import { useUser } from "../../context/UserContextObject";

const DashboardLayout = ({ children, activeMenu }) => {
  const { user } = useUser();

  return (
    <div className="min-h-screen bg-[var(--surface-page)] text-[var(--text-main)]">
      <Navbar activeMenu={activeMenu} />

      {user && (
        <div className="flex">
          <div className="hidden lg:block shrink-0">
            <SideMenu activeMenu={activeMenu} />
          </div>

          <main className="grow min-w-0 mx-4 md:mx-6 pb-8">{children}</main>
        </div>
      )}
    </div>
  );
};

export default DashboardLayout;
