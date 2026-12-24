import { useState, useEffect, useCallback, useMemo } from "react";
import { UserContext } from "./UserContextObject";
import axiosInstance from "../utils/axiosInstance";
import { API_PATHS } from "../utils/apiPaths";

const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(() =>
    Boolean(localStorage.getItem("token")),
  );

  const updateUser = useCallback((userData) => {
    setUser(userData);
    setIsAuthLoading(false);
  }, []);

  const clearUser = useCallback(() => {
    localStorage.removeItem("token");
    setUser(null);
    setIsAuthLoading(false);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setIsAuthLoading(false);
      return;
    }

    let isMounted = true;

    const bootstrapUser = async () => {
      try {
        const response = await axiosInstance.get(API_PATHS.AUTH.GET_USER_INFO);
        if (isMounted && response.data) {
          setUser(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch user info:", error);
        if (isMounted) {
          localStorage.removeItem("token");
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsAuthLoading(false);
        }
      }
    };

    bootstrapUser();

    return () => {
      isMounted = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthLoading,
      updateUser,
      clearUser,
    }),
    [user, isAuthLoading, updateUser, clearUser],
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export default UserProvider;
