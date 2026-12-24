import { createContext, useContext } from "react";

export const UserContext = createContext({
  user: null,
  isAuthLoading: false,
  updateUser: () => {},
  clearUser: () => {},
});

export const useUser = () => useContext(UserContext);
