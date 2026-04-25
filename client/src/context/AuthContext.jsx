import { createContext, useContext, useMemo, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const legacyToken = localStorage.getItem("pos_token");
    const legacyUser = localStorage.getItem("pos_user");
    if (!localStorage.getItem("beanpos_token") && legacyToken) {
      localStorage.setItem("beanpos_token", legacyToken);
    }
    if (!localStorage.getItem("beanpos_user") && legacyUser) {
      localStorage.setItem("beanpos_user", legacyUser);
    }

    const stored = localStorage.getItem("beanpos_user") || legacyUser;
    return stored ? JSON.parse(stored) : null;
  });

  const login = async (payload) => {
    const { data } = await api.post("/auth/login", payload);
    localStorage.setItem("beanpos_token", data.token);
    localStorage.setItem("beanpos_user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    localStorage.setItem("beanpos_token", data.token);
    localStorage.setItem("beanpos_user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("beanpos_token");
    localStorage.removeItem("beanpos_user");
    localStorage.removeItem("pos_token");
    localStorage.removeItem("pos_user");
    setUser(null);
  };

  const value = useMemo(() => ({ user, login, register, logout }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
