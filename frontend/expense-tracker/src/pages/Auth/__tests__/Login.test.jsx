import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "../../../context/ThemeContext";
import { UserContext } from "../../../context/UserContextObject";
import Login from "../login";
import axiosInstance from "../../../utils/axiosInstance";

vi.mock("../../../utils/axiosInstance", () => ({
  default: {
    post: vi.fn(),
  },
}));

describe("Login page", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("validates invalid email before making an API request", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <UserContext.Provider
          value={{ user: null, isAuthLoading: false, updateUser: vi.fn(), clearUser: vi.fn() }}
        >
          <MemoryRouter initialEntries={["/login"]}>
            <Login />
          </MemoryRouter>
        </UserContext.Provider>
      </ThemeProvider>,
    );

    await user.type(screen.getByLabelText("Email Address"), "bad-email");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "LOGIN" }));

    expect(
      screen.getByText("Please enter a valid email address."),
    ).toBeInTheDocument();
    expect(axiosInstance.post).not.toHaveBeenCalled();
  });

  it("stores token, updates user context, and navigates to dashboard on success", async () => {
    const user = userEvent.setup();
    const updateUser = vi.fn();
    axiosInstance.post.mockResolvedValueOnce({
      data: {
        token: "jwt_access_token",
        user: { _id: "u1", fullName: "Alice", email: "alice@example.com" },
      },
    });

    render(
      <ThemeProvider>
        <UserContext.Provider
          value={{ user: null, isAuthLoading: false, updateUser, clearUser: vi.fn() }}
        >
          <MemoryRouter initialEntries={["/login"]}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/dashboard" element={<div>Dashboard Home</div>} />
            </Routes>
          </MemoryRouter>
        </UserContext.Provider>
      </ThemeProvider>,
    );

    await user.type(screen.getByLabelText("Email Address"), "alice@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByRole("button", { name: "LOGIN" }));

    await waitFor(() => {
      expect(screen.getByText("Dashboard Home")).toBeInTheDocument();
    });
    expect(localStorage.getItem("token")).toBe("jwt_access_token");
    expect(updateUser).toHaveBeenCalledWith({
      _id: "u1",
      fullName: "Alice",
      email: "alice@example.com",
    });
  });
});
