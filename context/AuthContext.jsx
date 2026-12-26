"use client";

import { FULL_ACCESS, NO_ACCESS, getAdminAccess, hasAnyAccess } from "@/lib/admin-access";
import { getMyAdminAccess } from "@/services/admin/admin.access.service";
import { getProfileData } from "@/services/user.service";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

const AuthContext = createContext();

const readStoredUser = () => {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem("userData") || "null");
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  // Admin sessions only: which dashboard modules this admin may open.
  const [adminAccess, setAdminAccess] = useState(NO_ACCESS);
  const [accessReady, setAccessReady] = useState(false);

  // Define fetchProfile as a reusable function
  const fetchProfile = useCallback(async () => {
    if (typeof window === "undefined") {
      setLoading(false);
      return;
    }

    const token = localStorage.getItem("authToken");
    const storedUser = readStoredUser();
    const role = (localStorage.getItem("userRole") || "").toLowerCase();
    const roleId = storedUser?.role?.id ?? storedUser?.roleId;
    const roleTitle = (
      storedUser?.role?.title ??
      storedUser?.role?.name ??
      ""
    ).toLowerCase();
    const isAdmin =
      role === "admin" || Number(roleId) === 2 || roleTitle === "admin";

    if (!token || token === "undefined" || token === "null") {
      setIsAuthenticated(false);
      setUser(null);
      setLoading(false);
      return;
    }

    // Admin sessions must not call the customer profile endpoint
    // (/auth/user): a 401 there makes the axios interceptor try to
    // refresh and, if that fails, wipe the session -> "auto logout"
    // right after entering /dashboard. Hydrate from login data instead.
    if (isAdmin) {
      setUser(storedUser);
      setIsAuthenticated(true);
      setLoading(false);

      // Load the admin's current roles and permissions (a super admin may
      // have changed them since this admin signed in).
      try {
        const access = await getMyAdminAccess();
        const merged = {
          ...(readStoredUser() || storedUser || {}),
          adminAccess: {
            isSuperAdmin: Boolean(access?.isSuperAdmin),
            permissions: Array.isArray(access?.permissions) ? access.permissions : [],
            roles: Array.isArray(access?.roles) ? access.roles : [],
          },
        };
        localStorage.setItem("userData", JSON.stringify(merged));
        setUser(merged);
        setAdminAccess(getAdminAccess(merged));
      } catch (err) {
        // 404: the backend does not have admin access control yet, so every
        // admin still has full access. Otherwise (e.g. offline) use what was
        // saved on the last load. The backend refuses anything an admin may
        // not do either way; this only affects what the dashboard shows.
        const stored = getAdminAccess(storedUser);
        const status = err?.response?.status;
        setAdminAccess(status === 404 || !hasAnyAccess(stored) ? FULL_ACCESS : stored);
      } finally {
        setAccessReady(true);
      }
      return;
    }

    try {
      const res = await getProfileData();
      setUser(res);
      setIsAuthenticated(true);
    } catch (err) {
      console.error("Failed to load profile", err);
      // A 401 is handled by the axios interceptor. For any other error,
      // keep the session alive using the cached login data.
      setUser(storedUser);
      setIsAuthenticated(Boolean(storedUser));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return (
    <AuthContext.Provider
      value={{ 
        isAuthenticated, 
        setIsAuthenticated, 
        user, 
        setUser, 
        loading,
        adminAccess,
        accessReady,
        refreshProfile: fetchProfile // Export this function
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => useContext(AuthContext);
