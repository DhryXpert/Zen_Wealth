import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { UserContext } from "../../context/UserContextObject";
import ProtectedRoute from "../auth/ProtectedRoute";

const renderProtected = (contextValue, initialPath = "/dashboard") => {
  return render(
    <UserContext.Provider value={contextValue}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<div>Protected Dashboard</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </UserContext.Provider>,
  );
};

describe("ProtectedRoute", () => {
  it("shows session verification state while loading", () => {
    renderProtected({
      user: null,
      isAuthLoading: true,
      updateUser: () => {},
      clearUser: () => {},
    });
    expect(screen.getByText("Verifying your session...")).toBeInTheDocument();
    expect(screen.queryByText("Protected Dashboard")).not.toBeInTheDocument();
  });

  it("redirects unauthenticated users to /login", () => {
    renderProtected({
      user: null,
      isAuthLoading: false,
      updateUser: () => {},
      clearUser: () => {},
    });
    expect(screen.getByText("Login Page")).toBeInTheDocument();
    expect(screen.queryByText("Protected Dashboard")).not.toBeInTheDocument();
  });

  it("renders protected child route when authenticated", () => {
    renderProtected({
      user: { _id: "u1", fullName: "Alice" },
      isAuthLoading: false,
      updateUser: () => {},
      clearUser: () => {},
    });
    expect(screen.getByText("Protected Dashboard")).toBeInTheDocument();
  });
});
