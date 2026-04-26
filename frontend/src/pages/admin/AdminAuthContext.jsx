import React, { createContext, useContext, useEffect, useState } from "react";
import { adminApi, ADMIN_TOKEN_KEY, ADMIN_USER_KEY } from "../../lib/api";

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(ADMIN_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) {
      setBooting(false);
      return;
    }
    adminApi
      .get("/admin/me")
      .then((res) => setUser(res.data))
      .catch(() => {
        localStorage.removeItem(ADMIN_TOKEN_KEY);
        localStorage.removeItem(ADMIN_USER_KEY);
        setUser(null);
      })
      .finally(() => setBooting(false));
  }, []);

  const login = async (username, password) => {
    const res = await adminApi.post("/admin/login", { username, password });
    const { access_token, user: u } = res.data;
    localStorage.setItem(ADMIN_TOKEN_KEY, access_token);
    localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(u));
    setUser(u);
    return u;
  };

  const logout = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_USER_KEY);
    setUser(null);
  };

  return (
    <AdminAuthContext.Provider value={{ user, booting, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  return ctx;
};
