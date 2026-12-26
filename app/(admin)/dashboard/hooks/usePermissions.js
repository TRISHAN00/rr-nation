"use client";

import { useAuthContext } from "@/context/AuthContext";
import { NO_ACCESS, canAny } from "@/lib/admin-access";

/**
 * The signed-in admin's permissions.
 *
 *   const { can, canAny } = usePermissions();
 *   {can("products.delete") && <DeleteButton />}
 *
 * Until access has loaded, everything is denied (nothing flashes in and out).
 * Hiding a button is only for convenience: the backend refuses the call anyway.
 */
export function usePermissions() {
  const { adminAccess, accessReady } = useAuthContext() || {};
  const access = accessReady ? adminAccess || NO_ACCESS : NO_ACCESS;
  return {
    ready: Boolean(accessReady),
    isSuperAdmin: Boolean(access.isSuperAdmin),
    roles: access.roles || [],
    can: (key) => canAny(access, key),
    canAny: (...keys) => canAny(access, ...keys),
  };
}
