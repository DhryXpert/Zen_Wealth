import { useUser } from "../context/UserContextObject";

export const useUserAuth = () => {
  return useUser();
};
