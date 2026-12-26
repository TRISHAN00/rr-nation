"use client";

import { usePermissions } from "../hooks/usePermissions";

/**
 * Renders children only if the admin has the permission (or any of them).
 *
 *   <Can permission="products.create"><Button>Add product</Button></Can>
 *   <Can anyOf={["products.create", "products.update"]}>…</Can>
 *   <Can permission="orders.update" fallback={<ReadOnlyBadge />}>…</Can>
 */
export function Can({ permission, anyOf, fallback = null, children }) {
  const { canAny } = usePermissions();
  const keys = anyOf || (permission ? [permission] : []);
  return keys.length && canAny(...keys) ? children : fallback;
}
